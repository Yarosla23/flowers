import { NextResponse } from "next/server";

import { canAcceptOrders } from "@/lib/billing";
import { assertRateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminKey } from "@/lib/supabase/env";
import { sendTelegramMessage } from "@/lib/telegram";
import { formatMoney } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validators/orders";

type CheckoutProduct = {
  id: string;
  title: string;
  price: number;
  image_url: string | null;
  stock_status: "in_stock" | "low_stock" | "out_of_stock";
  is_active: boolean;
};

export async function POST(request: Request) {
  const headers = request.headers;
  const ip = getClientIp(headers);

  try {
    assertRateLimit(`checkout:${ip}`, 10);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Превышен лимит запросов." },
      { status: 429 },
    );
  }

  if (!hasSupabaseAdminKey()) {
    return NextResponse.json(
      { error: "Магазин ещё не завершил серверную настройку. Попробуйте позже." },
      { status: 503 },
    );
  }

  const payload = await request.json();
  const parsed = checkoutSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Некорректные данные заказа." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdminClient();
  const customerName = sanitizePlainText(parsed.data.customerName);
  const phone = sanitizePlainText(parsed.data.phone);
  const deliveryAddress = sanitizePlainText(parsed.data.deliveryAddress);
  const note = parsed.data.note ? sanitizePlainText(parsed.data.note) : null;
  const { data: shop } = await supabase
    .from("shops")
    .select("*, shop_settings(*), subscriptions(*)")
    .eq("slug", parsed.data.shopSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (!shop) {
    return NextResponse.json({ error: "Магазин не найден." }, { status: 404 });
  }

  const subscription = Array.isArray(shop.subscriptions)
    ? shop.subscriptions[0]
    : shop.subscriptions;
  const settings = Array.isArray(shop.shop_settings)
    ? shop.shop_settings[0]
    : shop.shop_settings;

  const shopCanAcceptOrders = canAcceptOrders({
    checkoutEnabled: settings?.checkout_enabled,
    subscriptionStatus: subscription?.status,
  });

  if (!shopCanAcceptOrders) {
    return NextResponse.json(
      { error: "Этот магазин сейчас не принимает новые заказы." },
      { status: 402 },
    );
  }

  const productIds = parsed.data.items.map((item) => item.productId);
  const { data: products } = await supabase
    .from("products")
    .select("id, title, price, image_url, stock_status, is_active")
    .eq("shop_id", shop.id)
    .in("id", productIds)
    .eq("is_active", true);

  if (!products || products.length === 0) {
    return NextResponse.json({ error: "Не найдено доступных товаров для заказа." }, { status: 400 });
  }

  const priceMap = new Map(
    ((products ?? []) as CheckoutProduct[]).map((product: CheckoutProduct) => [
      product.id,
      product,
    ]),
  );
  let orderItems: Array<{
    product_id: string;
    title: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    image_url: string | null;
  }> = [];

  try {
    orderItems = parsed.data.items.map((item) => {
      const product = priceMap.get(item.productId);

      if (!product || product.stock_status === "out_of_stock") {
        throw new Error("Один из выбранных букетов недоступен.");
      }

      return {
        product_id: product.id,
        title: product.title,
        quantity: item.quantity,
        unit_price: Number(product.price),
        total_price: Number(product.price) * item.quantity,
        image_url: product.image_url,
      };
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Некорректное состояние корзины." },
      { status: 400 },
    );
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.total_price, 0);
  const deliveryFee = Number(settings?.delivery_fee ?? 0);
  const total = subtotal + deliveryFee;

  const { data: existingCustomer } = await supabase
    .from("customers")
    .select("*")
    .eq("shop_id", shop.id)
    .eq("phone", phone)
    .maybeSingle();

  const { data: customer } = existingCustomer
    ? await supabase
        .from("customers")
        .update({
          name: customerName,
          last_order_at: new Date().toISOString(),
          total_orders: existingCustomer.total_orders + 1,
        })
        .eq("id", existingCustomer.id)
        .select("*")
        .single()
    : await supabase
        .from("customers")
        .insert({
          shop_id: shop.id,
          name: customerName,
          phone,
          last_order_at: new Date().toISOString(),
          total_orders: 1,
        })
        .select("*")
        .single();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      shop_id: shop.id,
      customer_id: customer?.id ?? null,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      delivery_name: customerName,
      delivery_phone: phone,
      delivery_address: deliveryAddress,
      delivery_note: note,
      delivery_at: parsed.data.deliveryAt ? new Date(parsed.data.deliveryAt).toISOString() : null,
      currency: settings?.currency ?? "RUB",
    })
    .select("*")
    .single();

  if (orderError || !order) {
    return NextResponse.json(
      { error: orderError?.message ?? "Не удалось создать заказ." },
      { status: 500 },
    );
  }

  await supabase.from("order_items").insert(
    orderItems.map((item) => ({
      order_id: order.id,
      ...item,
    })),
  );

  const lines = orderItems
    .map(
      (item) =>
        `${item.title} x${item.quantity} - ${formatMoney(
          item.total_price,
          settings?.currency ?? "RUB",
        )}`,
    )
    .join("\n");

  await sendTelegramMessage({
    chatId: settings?.telegram_chat_id ?? "",
    text: [
      `<b>Новый заказ №${order.order_number}</b>`,
      `Клиент: ${customerName}`,
      `Телефон: ${phone}`,
      `Адрес: ${deliveryAddress}`,
      "",
      lines,
      "",
      `Итого: ${formatMoney(total, settings?.currency ?? "RUB")}`,
    ].join("\n"),
  });

  return NextResponse.json({ ok: true, orderId: order.id, orderNumber: order.order_number });
}
