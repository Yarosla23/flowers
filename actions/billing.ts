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
import { prisma } from "@/lib/prisma";
import { getStripeClient } from "@/lib/stripe";
import { absoluteUrl } from "@/lib/utils";
import { createYooKassaPayment } from "@/lib/yookassa";

async function activateDemoAccess(shopId: string, plan: "starter" | "pro" | "business") {
  await prisma.subscription.update({
    where: { shopId },
    data: {
      plan,
      status: "active",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(getNextPeriodEnd()),
      cancelAtPeriodEnd: false,
    },
  });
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
    isSuperAdmin: profile?.isSuperAdmin,
  });

  if (selectedPlan === "free") {
    if (!allowFreePlan) {
      throw new Error("Бесплатный тариф доступен только в демо-режиме или для администраторов.");
    }

    await activateDemoAccess(membership.shopId, "starter");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/billing");
    redirect("/dashboard/billing?checkout=free");
  }

  const plan = subscriptionPlans.find((item) => item.key === selectedPlan);
  if (!plan) {
    throw new Error("Неизвестный тариф.");
  }

  const subscription = await prisma.subscription.findUnique({
    where: { shopId: membership.shopId },
    select: { stripeCustomerId: true },
  });

  if (isBillingDemoMode() || hasFullAccess) {
    await activateDemoAccess(membership.shopId, plan.key);
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/billing");
    redirect("/dashboard/billing?checkout=demo");
  }

  const provider = getBillingProvider();

  if (provider === "yookassa") {
    const payment = await createYooKassaPayment({
      amount: plan.monthlyPrice,
      description: `Подписка ${plan.name} для магазина ${membership.shop.name}`,
      plan: plan.key,
      shopId: membership.shopId,
    });

    await prisma.subscription.update({
      where: { shopId: membership.shopId },
      data: {
        stripeCheckoutSessionId: payment.id,
        plan: plan.key,
      },
    });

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
    customer: subscription?.stripeCustomerId ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: absoluteUrl("/dashboard/billing?checkout=success"),
    cancel_url: absoluteUrl("/dashboard/billing?checkout=cancelled"),
    metadata: {
      shopId: membership.shopId,
      plan: plan.key,
    },
    allow_promotion_codes: true,
  });

  await prisma.subscription.update({
    where: { shopId: membership.shopId },
    data: {
      stripeCheckoutSessionId: session.id,
      plan: plan.key,
    },
  });

  revalidatePath("/dashboard/billing");
  redirect(session.url!);
}

export async function createStripeCheckoutAction(formData: FormData) {
  return createBillingCheckoutAction(formData);
}
