import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { ConfirmActionButton } from "@/components/ui/confirm-action-button";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useMe } from "@/hooks/api/use-auth";
import { useAdminShops, useUpdateShopSuspension } from "@/hooks/api/use-admin";

const subscriptionStatusLabels: Record<string, string> = {
  active: "Активна",
  trialing: "Пробный период",
  past_due: "Просрочена",
  canceled: "Отменена",
  inactive: "Не активна",
};

function getSubscriptionStatusLabel(status?: string | null) {
  if (!status) return subscriptionStatusLabels.inactive;
  return subscriptionStatusLabels[status] ?? status;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { data: user, isLoading: userLoading } = useMe();
  const { data: shops, isLoading } = useAdminShops(!!user?.is_super_admin);
  const suspensionMutation = useUpdateShopSuspension();

  useEffect(() => {
    if (!userLoading && user && !user.is_super_admin) {
      navigate("/dashboard", { replace: true });
    }
  }, [userLoading, user, navigate]);

  if (userLoading || !user?.is_super_admin || isLoading || !shops) {
    return <AppLoadingScreen />;
  }

  const activeSubscriptions = shops.filter((shop) => shop.subscription_status === "active").length;

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Администрирование платформы</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Платформа</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Контроль магазинов и подписок на уровне всей системы.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Аналитика платформы</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Всего магазинов</p>
            <p className="mt-2 font-display text-3xl font-semibold">{shops.length}</p>
          </div>
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Активные подписки</p>
            <p className="mt-2 font-display text-3xl font-semibold">{activeSubscriptions}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Магазины</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:hidden">
            {shops.length > 0 ? (
              shops.map((shop) => (
                <article key={shop.id} className="panel-muted grid gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{shop.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{shop.slug}</p>
                    </div>
                    <span className="rounded-full border border-border/70 bg-white px-2.5 py-1 text-xs font-semibold">
                      {shop.is_active ? "Активен" : "Отключен"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Статус подписки: {getSubscriptionStatusLabel(shop.subscription_status)}
                  </p>
                  <ConfirmActionButton
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    pending={suspensionMutation.isPending}
                    confirmMessage={
                      shop.is_active
                        ? `Отключить магазин «${shop.name}»? Он перестанет принимать заказы.`
                        : `Восстановить магазин «${shop.name}» и снова открыть приём заказов?`
                    }
                    pendingLabel="Применение..."
                    onClick={() =>
                      suspensionMutation.mutate({ shopId: shop.id, suspend: shop.is_active })
                    }
                  >
                    {shop.is_active ? "Отключить" : "Восстановить"}
                  </ConfirmActionButton>
                </article>
              ))
            ) : (
              <div className="rounded-[1.2rem] border border-dashed border-border bg-white/82 px-4 py-8 text-center">
                <p className="text-sm font-semibold">Магазины не найдены</p>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Адрес</TableHead>
                  <TableHead>Статус подписки</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shops.map((shop) => (
                  <TableRow key={shop.id}>
                    <TableCell>{shop.name}</TableCell>
                    <TableCell>{shop.slug}</TableCell>
                    <TableCell>{getSubscriptionStatusLabel(shop.subscription_status)}</TableCell>
                    <TableCell>{shop.is_active ? "Активен" : "Отключен"}</TableCell>
                    <TableCell className="text-right">
                      <ConfirmActionButton
                        variant="ghost"
                        size="sm"
                        pending={suspensionMutation.isPending}
                        confirmMessage={
                          shop.is_active
                            ? `Отключить магазин «${shop.name}»? Он перестанет принимать заказы.`
                            : `Восстановить магазин «${shop.name}» и снова открыть приём заказов?`
                        }
                        pendingLabel="Применение..."
                        onClick={() =>
                          suspensionMutation.mutate({ shopId: shop.id, suspend: shop.is_active })
                        }
                      >
                        {shop.is_active ? "Отключить" : "Восстановить"}
                      </ConfirmActionButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
