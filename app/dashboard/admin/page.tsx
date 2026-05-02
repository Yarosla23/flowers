import { toggleShopSuspensionAction } from "@/actions/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireSuperAdmin } from "@/lib/auth";
import { subscriptionPlans } from "@/lib/constants";
import { getSupabaseServerClient } from "@/lib/supabase/server";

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

function getSubscriptionStatusLabel(status: string) {
  return subscriptionStatusLabels[status] ?? status;
}

export default async function DashboardAdminPage() {
  await requireSuperAdmin();
  const supabase = await getSupabaseServerClient();

  const [{ data: shops }, { data: subscriptions }] = await Promise.all([
    supabase.from("shops").select("*").order("created_at", { ascending: false }),
    supabase.from("subscriptions").select("*").order("created_at", { ascending: false }),
  ]);
  const typedShops = (shops ?? []) as Array<{
    id: string;
    name: string;
    slug: string;
    city: string;
    subscription_plan: string;
    is_active: boolean;
  }>;
  const typedSubscriptions = (subscriptions ?? []) as Array<{
    id: string;
    shop_id: string;
    plan: string;
    status: string;
    current_period_end: string | null;
  }>;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Аналитика платформы</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-muted-foreground md:grid-cols-3">
          <p>Всего магазинов: {typedShops.length}</p>
          <p>Подписок: {typedSubscriptions.length}</p>
          <p>
            Активных подписок:{" "}
            {typedSubscriptions.filter((item: { status: string }) => item.status === "active").length}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Магазины</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Адрес</TableHead>
                <TableHead>Город</TableHead>
                <TableHead>Тариф</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {typedShops.map((shop) => (
                <TableRow key={shop.id}>
                  <TableCell>{shop.name}</TableCell>
                  <TableCell>{shop.slug}</TableCell>
                  <TableCell>{shop.city}</TableCell>
                  <TableCell>{getPlanLabel(shop.subscription_plan)}</TableCell>
                  <TableCell>{shop.is_active ? "Активен" : "Отключен"}</TableCell>
                  <TableCell className="text-right">
                    <form action={toggleShopSuspensionAction}>
                      <input type="hidden" name="shopId" value={shop.id} />
                      <input
                        type="hidden"
                        name="shouldActivate"
                        value={shop.is_active ? "false" : "true"}
                      />
                      <Button variant="ghost" size="sm">
                        {shop.is_active ? "Отключить" : "Восстановить"}
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Подписки</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID магазина</TableHead>
                <TableHead>Тариф</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Окончание периода</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {typedSubscriptions.map((subscription) => (
                <TableRow key={subscription.id}>
                  <TableCell>{subscription.shop_id}</TableCell>
                  <TableCell>{getPlanLabel(subscription.plan)}</TableCell>
                  <TableCell>{getSubscriptionStatusLabel(subscription.status)}</TableCell>
                  <TableCell>
                    {subscription.current_period_end
                      ? new Date(subscription.current_period_end).toLocaleDateString("ru-RU")
                      : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
