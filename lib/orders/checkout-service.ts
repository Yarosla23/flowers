import { canAcceptOrders } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/sanitize";
import { sendTelegramMessage } from "@/lib/telegram";
import { formatMoney } from "@/lib/utils";
import type { CheckoutPayload } from "@/lib/validators/orders";

type CheckoutProduct = {
  id: string;
  title: string;
  price: import("@prisma/client/runtime/library").Decimal;
  imageUrl: string | null;
  stockStatus: string;
  isActive: boolean;
};

type CheckoutOrderItem = {
  productId: string;
  title: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl: string | null;
};

type ShopCheckoutContext = {
  id: string;
  settings: {
    checkoutEnabled: boolean;
    deliveryFee: import("@prisma/client/runtime/library").Decimal;
    currency: string;
    telegramChatId: string | null;
  } | null;
  subscription: {
    status: string;
  } | null;
};

export class CheckoutServiceError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "CheckoutServiceError";
    this.status = status;
  }
}

function ensureFutureDeliveryAt(rawDeliveryAt?: string): Date | null {
  if (!rawDeliveryAt) {
    return null;
  }

  const deliveryAt = new Date(rawDeliveryAt);
  if (!Number.isFinite(deliveryAt.getTime())) {
    throw new CheckoutServiceError("Укажите корректную дату и время доставки.", 400);
  }
  if (deliveryAt.getTime() < Date.now() - 60_000) {
    throw new CheckoutServiceError("Дата и время доставки должны быть в будущем.", 400);
  }

  return deliveryAt;
}

async function loadShopContext(shopSlug: string): Promise<ShopCheckoutContext> {
  const shop = await prisma.shop.findFirst({
    where: { slug: shopSlug, isActive: true },
    select: {
      id: true,
      settings: {
        select: {
          checkoutEnabled: true,
          deliveryFee: true,
          currency: true,
          telegramChatId: true,
        },
      },
      subscription: {
        select: { status: true },
      },
    },
  });

  if (!shop) {
    throw new CheckoutServiceError("Магазин не найден.", 404);
  }

  return shop;
}

async function loadProducts(shopId: string, productIds: string[]): Promise<CheckoutProduct[]> {
  const products = await prisma.product.findMany({
    where: { shopId, id: { in: productIds }, isActive: true },
    select: { id: true, title: true, price: true, imageUrl: true, stockStatus: true, isActive: true },
  });

  if (!products || products.length === 0) {
    throw new CheckoutServiceError("Не найдено доступных товаров для заказа.", 400);
  }

  return products;
}

function buildOrderItems(
  products: CheckoutProduct[],
  items: CheckoutPayload["items"],
): CheckoutOrderItem[] {
  const byId = new Map(products.map((p) => [p.id, p]));

  return items.map((item) => {
    const product = byId.get(item.productId);
    if (!product || product.stockStatus === "out_of_stock") {
      throw new CheckoutServiceError("Один из выбранных букетов недоступен.", 400);
    }

    const unitPrice = Number(product.price);
    return {
      productId: product.id,
      title: product.title,
      quantity: item.quantity,
      unitPrice,
      totalPrice: unitPrice * item.quantity,
      imageUrl: product.imageUrl,
    };
  });
}

async function upsertCustomer(shopId: string, name: string, phone: string): Promise<string> {
  const existing = await prisma.customer.findUnique({
    where: { shopId_phone: { shopId, phone } },
    select: { id: true },
  });

  if (existing) {
    return existing.id;
  }

  const customer = await prisma.customer.create({
    data: { shopId, name, phone },
    select: { id: true },
  });

  return customer.id;
}

async function createOrderWithItems(input: {
  shopId: string;
  customerId: string;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  note: string | null;
  deliveryAt: Date | null;
  currency: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  orderItems: CheckoutOrderItem[];
}) {
  const order = await prisma.order.create({
    data: {
      shopId: input.shopId,
      customerId: input.customerId,
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      total: input.total,
      deliveryName: input.customerName,
      deliveryPhone: input.phone,
      deliveryAddress: input.deliveryAddress,
      deliveryNote: input.note,
      deliveryAt: input.deliveryAt,
      currency: input.currency,
      orderItems: {
        create: input.orderItems.map((item) => ({
          productId: item.productId,
          title: item.title,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          imageUrl: item.imageUrl,
        })),
      },
    },
    select: { id: true, orderNumber: true },
  });

  return { id: order.id, orderNumber: order.orderNumber };
}

async function syncCustomerStats(shopId: string, customerId: string, customerName: string) {
  try {
    const totalOrders = await prisma.order.count({
      where: { shopId, customerId },
    });

    await prisma.customer.update({
      where: { id: customerId },
      data: {
        name: customerName,
        lastOrderAt: new Date(),
        totalOrders,
      },
    });
  } catch (error) {
    console.error("Failed to refresh customer stats after checkout", {
      shopId,
      customerId,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

async function notifyTelegram(input: {
  orderId: string;
  orderNumber: number;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  total: number;
  currency: string;
  chatId: string | null;
  orderItems: CheckoutOrderItem[];
}) {
  const lines = input.orderItems
    .map(
      (item) =>
        `${item.title} x${item.quantity} - ${formatMoney(item.totalPrice, input.currency)}`,
    )
    .join("\n");

  try {
    await sendTelegramMessage({
      chatId: input.chatId ?? "",
      text: [
        `<b>Новый заказ №${input.orderNumber}</b>`,
        `Клиент: ${input.customerName}`,
        `Телефон: ${input.phone}`,
        `Адрес: ${input.deliveryAddress}`,
        "",
        lines,
        "",
        `Итого: ${formatMoney(input.total, input.currency)}`,
      ].join("\n"),
    });
  } catch (error) {
    console.error("Failed to send Telegram notification for order", {
      orderId: input.orderId,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function createCheckoutOrder(payload: CheckoutPayload) {
  const deliveryAt = ensureFutureDeliveryAt(payload.deliveryAt || undefined);
  const customerName = sanitizePlainText(payload.customerName);
  const phone = sanitizePlainText(payload.phone);
  const deliveryAddress = sanitizePlainText(payload.deliveryAddress);
  const note = payload.note ? sanitizePlainText(payload.note) : null;

  const shopContext = await loadShopContext(payload.shopSlug);
  const canCheckout = canAcceptOrders({
    checkoutEnabled: shopContext.settings?.checkoutEnabled,
    subscriptionStatus: shopContext.subscription?.status,
  });
  if (!canCheckout) {
    throw new CheckoutServiceError("Этот магазин сейчас не принимает новые заказы.", 402);
  }

  const productIds = payload.items.map((item) => item.productId);
  const products = await loadProducts(shopContext.id, productIds);
  const orderItems = buildOrderItems(products, payload.items);

  const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const rawDeliveryFee = Number(shopContext.settings?.deliveryFee ?? 0);
  const deliveryFee = Number.isFinite(rawDeliveryFee) ? rawDeliveryFee : 0;
  const total = subtotal + deliveryFee;
  const currency = shopContext.settings?.currency ?? "RUB";

  const customerId = await upsertCustomer(shopContext.id, customerName, phone);
  const order = await createOrderWithItems({
    shopId: shopContext.id,
    customerId,
    customerName,
    phone,
    deliveryAddress,
    note,
    deliveryAt,
    currency,
    subtotal,
    deliveryFee,
    total,
    orderItems,
  });

  await syncCustomerStats(shopContext.id, customerId, customerName);
  await notifyTelegram({
    orderId: order.id,
    orderNumber: order.orderNumber,
    customerName,
    phone,
    deliveryAddress,
    total,
    currency,
    chatId: shopContext.settings?.telegramChatId ?? null,
    orderItems,
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
  };
}
