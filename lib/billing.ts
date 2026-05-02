export type BillingProvider = "demo" | "yookassa" | "stripe";

const ACTIVE_SUBSCRIPTION_STATUSES = ["trialing", "active"] as const;

export function isSubscriptionActive(status?: string | null) {
  return typeof status === "string" && ACTIVE_SUBSCRIPTION_STATUSES.includes(status as (typeof ACTIVE_SUBSCRIPTION_STATUSES)[number]);
}

export function isBillingDemoMode() {
  return (
    process.env.NEXT_PUBLIC_BILLING_DEMO_MODE === "true" ||
    process.env.BILLING_DEMO_MODE === "true"
  );
}

export function getBillingProvider(): BillingProvider {
  const configuredProvider = (
    process.env.NEXT_PUBLIC_BILLING_PROVIDER ||
    process.env.BILLING_PROVIDER ||
    ""
  ).toLowerCase();

  if (configuredProvider === "demo" || configuredProvider === "yookassa" || configuredProvider === "stripe") {
    return configuredProvider;
  }

  if (isBillingDemoMode()) {
    return "demo";
  }

  if (process.env.YOOKASSA_SHOP_ID && process.env.YOOKASSA_SECRET_KEY) {
    return "yookassa";
  }

  if (process.env.STRIPE_SECRET_KEY) {
    return "stripe";
  }

  return "demo";
}

export function getBillingProviderLabel(provider = getBillingProvider()) {
  switch (provider) {
    case "demo":
      return "Демо-режим";
    case "yookassa":
      return "ЮKassa";
    case "stripe":
      return "Stripe";
    default:
      return provider;
  }
}

export function canUseFreePlan({
  hasFullAccess = false,
  isSuperAdmin = false,
}: {
  hasFullAccess?: boolean;
  isSuperAdmin?: boolean;
}) {
  return isBillingDemoMode() || hasFullAccess || isSuperAdmin;
}

export function getEffectiveSubscriptionStatus(status?: string | null, hasFullAccess = false) {
  if (hasFullAccess || isBillingDemoMode()) {
    return "active";
  }

  return status ?? "inactive";
}

export function canAcceptOrders({
  checkoutEnabled,
  subscriptionStatus,
}: {
  checkoutEnabled?: boolean | null;
  subscriptionStatus?: string | null;
}) {
  if (!checkoutEnabled) {
    return false;
  }

  if (isBillingDemoMode()) {
    return true;
  }

  return isSubscriptionActive(subscriptionStatus);
}

export function getNextPeriodEnd(days = 30) {
  const current = new Date();
  current.setDate(current.getDate() + days);

  return current.toISOString();
}
