import { NextResponse } from "next/server";

import { getNextPeriodEnd } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { getYooKassaPayment } from "@/lib/yookassa";

type YooKassaWebhookPayload = {
  event?: string;
  object?: {
    id: string;
    status: string;
    metadata?: {
      shopId?: string;
      plan?: "starter" | "pro" | "business";
    };
  };
};

export async function POST(request: Request) {
  let payload: YooKassaWebhookPayload;
  try {
    payload = (await request.json()) as YooKassaWebhookPayload;
  } catch {
    return NextResponse.json(
      { received: false, error: "Некорректный JSON в webhook ЮKassa." },
      { status: 400 },
    );
  }

  const payment = payload.object;
  const shopId = payment?.metadata?.shopId;
  const plan = payment?.metadata?.plan;

  if (!payment || !shopId || !plan || !payment.id) {
    return NextResponse.json({ received: false, error: "Некорректный webhook ЮKassa." }, { status: 400 });
  }
  if (plan !== "starter" && plan !== "pro" && plan !== "business") {
    return NextResponse.json({ received: false, error: "Неизвестный тариф в webhook ЮKassa." }, { status: 400 });
  }

  let verifiedPayment;
  try {
    verifiedPayment = await getYooKassaPayment(payment.id);
  } catch (error) {
    return NextResponse.json(
      {
        received: false,
        error: error instanceof Error ? error.message : "Не удалось проверить платёж в ЮKassa.",
      },
      { status: 400 },
    );
  }

  if (
    verifiedPayment.id !== payment.id ||
    verifiedPayment.metadata?.shopId !== shopId ||
    verifiedPayment.metadata?.plan !== plan
  ) {
    return NextResponse.json(
      { received: false, error: "Webhook ЮKassa не прошёл проверку метаданных." },
      { status: 400 },
    );
  }

  if (verifiedPayment.status === "succeeded") {
    const updated = await prisma.subscription.updateMany({
      where: { shopId, stripeCheckoutSessionId: payment.id },
      data: {
        plan,
        status: "active",
        stripeCheckoutSessionId: payment.id,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(getNextPeriodEnd()),
        cancelAtPeriodEnd: false,
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { received: false, error: "Подписка для платежа не найдена." },
        { status: 404 },
      );
    }
  }

  if (verifiedPayment.status === "canceled") {
    const updated = await prisma.subscription.updateMany({
      where: { shopId, stripeCheckoutSessionId: payment.id },
      data: {
        status: "past_due",
        stripeCheckoutSessionId: payment.id,
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { received: false, error: "Подписка для платежа не найдена." },
        { status: 404 },
      );
    }
  }

  return NextResponse.json({ received: true });
}
