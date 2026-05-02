"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { hasFullAccessOverride } from "@/lib/access";
import {
  canUseFreePlan,
  getBillingProvider,
  getNextPeriodEnd,
  isBillingDemoMode,
} from "@/lib/billing";
import { getCurrentProfile, requireShopMembership, requireUser } from "@/lib/auth";
import { subscriptionPlans } from "@/lib/constants";
import { getStripeClient } from "@/lib/stripe";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { absoluteUrl } from "@/lib/utils";
import { createYooKassaPayment } from "@/lib/yookassa";

async function activateDemoAccess(shopId: string, plan: "starter" | "pro" | "business") {
  const supabase = await getSupabaseServerClient();

  await supabase
    .from("subscriptions")
    .update({
      plan,
      status: "active",
      current_period_start: new Date().toISOString(),
      current_period_end: getNextPeriodEnd(),
      cancel_at_period_end: false,
    })
    .eq("shop_id", shopId);
}

export async function createBillingCheckoutAction(formData: FormData) {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);
  const membership = await requireShopMembership();
  const selectedPlan = formData.get("plan");

  if (typeof selectedPlan !== "string") {
    throw new Error("Сначала выберите тариф.");
  }

  const hasFullAccess = hasFullAccessOverride(user.email);
  const allowFreePlan = canUseFreePlan({
    hasFullAccess,
    isSuperAdmin: profile?.is_super_admin,
  });

  if (selectedPlan === "free") {
    if (!allowFreePlan) {
      throw new Error("Бесплатный тариф доступен только в демо-режиме или для администраторов.");
    }

    await activateDemoAccess(membership.shop_id, "starter");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/billing");
    redirect("/dashboard/billing?checkout=free");
  }

  const plan = subscriptionPlans.find((item) => item.key === selectedPlan);

  if (!plan) {
    throw new Error("Неизвестный тариф.");
  }

  const supabase = await getSupabaseServerClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("shop_id", membership.shop_id)
    .maybeSingle();

  if (isBillingDemoMode() || hasFullAccess) {
    await activateDemoAccess(membership.shop_id, plan.key);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/billing");
    redirect("/dashboard/billing?checkout=demo");
  }

  const provider = getBillingProvider();

  if (provider === "yookassa") {
    const payment = await createYooKassaPayment({
      amount: plan.monthlyPrice,
      description: `Подписка ${plan.name} для магазина ${membership.shops.name}`,
      plan: plan.key,
      shopId: membership.shop_id,
    });

    await supabase
      .from("subscriptions")
      .update({
        stripe_checkout_session_id: payment.id,
        plan: plan.key,
      })
      .eq("shop_id", membership.shop_id);

    revalidatePath("/dashboard/billing");
    redirect(payment.confirmation!.confirmation_url!);
  }

  const priceId = process.env[plan.priceIdEnvKey];
  if (!priceId) {
    throw new Error(`Не задана переменная окружения ${plan.priceIdEnvKey}.`);
  }

  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: subscription?.stripe_customer_id ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: absoluteUrl("/dashboard/billing?checkout=success"),
    cancel_url: absoluteUrl("/dashboard/billing?checkout=cancelled"),
    metadata: {
      shopId: membership.shop_id,
      plan: plan.key,
    },
    allow_promotion_codes: true,
  });

  await supabase
    .from("subscriptions")
    .update({
      stripe_checkout_session_id: session.id,
      plan: plan.key,
    })
    .eq("shop_id", membership.shop_id);

  revalidatePath("/dashboard/billing");
  redirect(session.url!);
}

export async function createStripeCheckoutAction(formData: FormData) {
  return createBillingCheckoutAction(formData);
}
