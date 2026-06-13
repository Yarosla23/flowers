import { Button } from "@/components/ui/button";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBillingCheckout, useSubscription } from "@/hooks/api/use-billing";
import { useRequireShop } from "@/hooks/use-current-shop";
import { subscriptionPlans } from "@/lib/constants";
import { getErrorMessage } from "@/lib/errors";
import { formatMoney } from "@/lib/utils";
import { toast } from "sonner";

const subscriptionStatusLabels: Record<string, string> = {
  active: "Активна",
  trialing: "Пробный период",
  past_due: "Просрочена",
  canceled: "Отменена",
  inactive: "Не активна",
};

function getPlanLabel(planKey: string) {
  return subscriptionPlans.find((plan) => plan.key === planKey)?.name ?? planKey;
}

function getSubscriptionStatusLabel(status?: string | null) {
  if (!status) return subscriptionStatusLabels.inactive;
  return subscriptionStatusLabels[status] ?? status;
}

export default function BillingPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: subscription, isLoading: subscriptionLoading } = useSubscription(shopId ?? "", !!shopId);
  const checkoutMutation = useBillingCheckout(shopId ?? "");

  if (shopLoading || subscriptionLoading || !shopId) {
    return <AppLoadingScreen />;
  }

  async function handleCheckout(plan: string) {
    try {
      const result = await checkoutMutation.mutateAsync({ plan });
      if (result.status === "redirect" && result.redirect_url) {
        window.location.href = result.redirect_url;
        return;
      }
      toast.success("Тариф активирован.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Не удалось перейти к оплате."));
    }
  }

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Монетизация</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Подписка</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Выберите тариф и следите за текущим периодом оплаты.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Текущая подписка</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <p>
            Тариф: <span className="font-semibold text-foreground">{getPlanLabel(subscription?.plan ?? "starter")}</span>
          </p>
          <p>
            Статус: <span className="font-semibold text-foreground">{getSubscriptionStatusLabel(subscription?.status)}</span>
          </p>
          <p>
            Окончание периода:{" "}
            <span className="font-semibold text-foreground">
              {subscription?.current_period_end
                ? new Date(subscription.current_period_end).toLocaleDateString("ru-RU")
                : "Не начат"}
            </span>
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {subscriptionPlans.map((plan) => (
          <Card key={plan.key} className={subscription?.plan === plan.key ? "border-primary" : undefined}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
              <p className="text-4xl font-semibold">{formatMoney(plan.monthlyPrice)}</p>
            </CardHeader>
            <CardContent className="grid gap-3">
              {plan.features.map((feature) => (
                <p key={feature} className="text-sm text-muted-foreground">
                  {feature}
                </p>
              ))}
              <Button
                type="button"
                disabled={checkoutMutation.isPending}
                onClick={() => handleCheckout(plan.key)}
              >
                {checkoutMutation.isPending
                  ? "Переход к оплате..."
                  : subscription?.plan === plan.key
                    ? "Продлить тариф"
                    : "Выбрать тариф"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
