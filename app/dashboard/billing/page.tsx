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
import { getSupabaseServerClient } from "@/lib/supabase/server";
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
  if (!status) {
    return subscriptionStatusLabels.inactive;
  }

  return subscriptionStatusLabels[status] ?? status;
}

export default async function DashboardBillingPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);
  const membership = await requireShopMembership();
  const supabase = await getSupabaseServerClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("shop_id", membership.shop_id)
    .maybeSingle();
  const hasFullAccess = hasFullAccessOverride(user.email);
  const effectiveStatus = getEffectiveSubscriptionStatus(subscription?.status, hasFullAccess);
  const provider = getBillingProvider();
  const isDemo = isBillingDemoMode();
  const allowFreePlan = canUseFreePlan({
    hasFullAccess,
    isSuperAdmin: profile?.is_super_admin,
  });
  const visiblePlans = allowFreePlan
    ? [freeAccessPlan, ...subscriptionPlans]
    : subscriptionPlans;

  return (
    <div className="grid gap-6">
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
        <CardContent className="grid gap-2 text-sm text-muted-foreground">
          <p>Тариф: {getPlanLabel(subscription?.plan ?? membership.shops.subscription_plan)}</p>
          <p>Статус: {getSubscriptionStatusLabel(effectiveStatus)}</p>
          <p>Провайдер оплаты: {getBillingProviderLabel(provider)}</p>
          <p>
            Окончание периода:{" "}
            {subscription?.current_period_end
              ? new Date(subscription.current_period_end).toLocaleDateString("ru-RU")
              : "Не начат"}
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
