import { createBillingCheckoutAction } from "@/actions/billing";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SubmitButton } from "@/components/forms/submit-button";
import { hasFullAccessOverride } from "@/lib/access";
import {
  canUseFreePlan,
  getBillingProvider,
  getBillingProviderLabel,
  getEffectiveSubscriptionStatus,
  isBillingDemoMode,
} from "@/lib/billing";
import { freeAccessPlan, subscriptionPlans } from "@/lib/constants";
import { getCurrentProfile, requireShopMembership, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";

const subscriptionStatusLabels: Record<string, string> = {
  active: "Активна",
  trialing: "Пробный период",
  past_due: "Просрочена",
  canceled: "Отменена",
  unpaid: "Не оплачена",
  incomplete: "Ожидает оплаты",
  incomplete_expired: "Счёт истёк",
  inactive: "Не активна",
};

function getPlanLabel(planKey: string) {
  return subscriptionPlans.find((plan) => plan.key === planKey)?.name ?? planKey;
}

function getSubscriptionStatusLabel(status?: string | null) {
  if (!status) return subscriptionStatusLabels.inactive;
  return subscriptionStatusLabels[status] ?? status;
}

export default async function DashboardBillingPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);
  const membership = await requireShopMembership();
  const subscription = await prisma.subscription.findUnique({
    where: { shopId: membership.shopId },
    select: { plan: true, status: true, currentPeriodEnd: true },
  });
  const hasFullAccess = hasFullAccessOverride(user.email);
  const effectiveStatus = getEffectiveSubscriptionStatus(subscription?.status, hasFullAccess);
  const provider = getBillingProvider();
  const isDemo = isBillingDemoMode();
  const allowFreePlan = canUseFreePlan({
    hasFullAccess,
    isSuperAdmin: profile?.isSuperAdmin,
  });
  const visiblePlans = allowFreePlan ? [freeAccessPlan, ...subscriptionPlans] : subscriptionPlans;

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Монетизация</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Подписка</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Выберите тариф и следите за текущим периодом оплаты.
        </p>
      </section>

      {isDemo ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 text-sm text-foreground">
            Демо-режим активен: оформление подписки отключено, магазин может принимать заказы без оплаты.
          </CardContent>
        </Card>
      ) : null}

      {hasFullAccess ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 text-sm text-foreground">
            Для аккаунта {user.email} включён полный тестовый доступ без обязательной оплаты подписки.
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Текущая подписка</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <p>Тариф: <span className="font-semibold text-foreground">{getPlanLabel(subscription?.plan ?? membership.shop.subscriptionPlan)}</span></p>
          <p>Статус: <span className="font-semibold text-foreground">{getSubscriptionStatusLabel(effectiveStatus)}</span></p>
          <p>Провайдер оплаты: <span className="font-semibold text-foreground">{getBillingProviderLabel(provider)}</span></p>
          <p>
            Окончание периода:{" "}
            <span className="font-semibold text-foreground">
              {subscription?.currentPeriodEnd
                ? subscription.currentPeriodEnd.toLocaleDateString("ru-RU")
                : "Не начат"}
            </span>
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {visiblePlans.map((plan) => (
          <Card key={plan.key} className={subscription?.plan === plan.key ? "border-primary" : undefined}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
              <p className="text-4xl font-semibold">{formatMoney(plan.monthlyPrice)}</p>
            </CardHeader>
            <CardContent>
              <form action={createBillingCheckoutAction} className="grid gap-3">
                <input type="hidden" name="plan" value={plan.key} />
                {plan.features.map((feature) => (
                  <p key={feature} className="text-sm text-muted-foreground">
                    {feature}
                  </p>
                ))}
                <SubmitButton pendingLabel={provider === "demo" ? "Активация..." : "Переход к оплате..."}>
                  {provider === "demo"
                    ? "Активировать в демо-режиме"
                    : subscription?.plan === plan.key
                      ? "Продлить тариф"
                      : "Выбрать тариф"}
                </SubmitButton>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
