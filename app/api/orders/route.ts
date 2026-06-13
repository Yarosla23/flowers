import { NextResponse } from "next/server";

import {
  CheckoutServiceError,
  createCheckoutOrder,
} from "@/lib/orders/checkout-service";
import { assertRateLimit, getClientIp } from "@/lib/rate-limit";
import { checkoutSchema } from "@/lib/validators/orders";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);

  try {
    assertRateLimit(`checkout:${ip}`, 10);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Превышен лимит запросов." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Тело запроса должно быть в формате JSON." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Некорректные данные заказа." },
      { status: 400 },
    );
  }

  try {
    const result = await createCheckoutOrder(parsed.data);
    return NextResponse.json({ ok: true, orderId: result.orderId, orderNumber: result.orderNumber });
  } catch (error) {
    if (error instanceof CheckoutServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Unhandled checkout error", error);
    return NextResponse.json({ error: "Не удалось создать заказ." }, { status: 500 });
  }
}
