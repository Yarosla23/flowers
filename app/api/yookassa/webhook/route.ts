import { NextResponse } from "next/server";

import { getNextPeriodEnd } from "@/lib/billing";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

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
  const payload = (await request.json()) as YooKassaWebhookPayload;
  const payment = payload.object;
  const shopId = payment?.metadata?.shopId;
  const plan = payment?.metadata?.plan;

  if (!payment || !shopId || !plan) {
    return NextResponse.json({ received: false, error: "Некорректный webhook ЮKassa." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();

  if (payload.event === "payment.succeeded" || payment.status === "succeeded") {
    await supabase
      .from("subscriptions")
      .update({
        plan,
        status: "active",
        stripe_checkout_session_id: payment.id,
        current_period_start: new Date().toISOString(),
        current_period_end: getNextPeriodEnd(),
        cancel_at_period_end: false,
      })
      .eq("shop_id", shopId);
  }

  if (payload.event === "payment.canceled" || payment.status === "canceled") {
    await supabase
      .from("subscriptions")
      .update({
        status: "past_due",
        stripe_checkout_session_id: payment.id,
      })
      .eq("shop_id", shopId);
  }

  return NextResponse.json({ received: true });
}
