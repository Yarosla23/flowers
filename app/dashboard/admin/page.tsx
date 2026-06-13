import { toggleShopSuspensionAction } from "@/actions/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmActionButton } from "@/components/ui/confirm-action-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireSuperAdmin } from "@/lib/auth";
import { subscriptionPlans } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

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

  const [shops, subscriptions] = await Promise.all([
    prisma.shop.findMany({
      select: { id: true, name: true, slug: true, city: true, subscriptionPlan: true, isActive: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.subscription.findMany({
      select: { id: true, shopId: true, plan: true, status: true, currentPeriodEnd: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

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
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Всего магазинов</p>
            <p className="mt-2 font-display text-3xl font-semibold">{shops.length}</p>
          </div>
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Всего подписок</p>
            <p className="mt-2 font-display text-3xl font-semibold">{subscriptions.length}</p>
          </div>
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Активные подписки</p>
            <p className="mt-2 font-display text-3xl font-semibold">
              {subscriptions.filter((s) => s.status === "active").length}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Магазины</CardTitle>
        </CardHeader>
        <CardContent>
          <>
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
                        {shop.isActive ? "Активен" : "Отключен"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">Город: {shop.city || "—"}</p>
                    <p className="text-sm text-muted-foreground">
                      Тариф: {getPlanLabel(shop.subscriptionPlan)}
                    </p>
                    <form action={toggleShopSuspensionAction}>
                      <input type="hidden" name="shopId" value={shop.id} />
                      <input type="hidden" name="shouldActivate" value={shop.isActive ? "false" : "true"} />
                      <ConfirmActionButton
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        confirmMessage={
                          shop.isActive
                            ? `Отключить магазин «${shop.name}»? Он перестанет принимать заказы.`
                            : `Восстановить магазин «${shop.name}» и снова открыть приём заказов?`
                        }
                        pendingLabel="Применение..."
                      >
                        {shop.isActive ? "Отключить" : "Восстановить"}
                      </ConfirmActionButton>
                    </form>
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
                    <TableHead>Город</TableHead>
                    <TableHead>Тариф</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead className="text-right">Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shops.map((shop) => (
                    <TableRow key={shop.id}>
                      <TableCell>{shop.name}</TableCell>
                      <TableCell>{shop.slug}</TableCell>
                      <TableCell>{shop.city}</TableCell>
                      <TableCell>{getPlanLabel(shop.subscriptionPlan)}</TableCell>
                      <TableCell>{shop.isActive ? "Активен" : "Отключен"}</TableCell>
                      <TableCell className="text-right">
                        <form action={toggleShopSuspensionAction}>
                          <input type="hidden" name="shopId" value={shop.id} />
                          <input type="hidden" name="shouldActivate" value={shop.isActive ? "false" : "true"} />
                          <ConfirmActionButton
                            variant="ghost"
                            size="sm"
                            confirmMessage={
                              shop.isActive
                                ? `Отключить магазин «${shop.name}»? Он перестанет принимать заказы.`
                                : `Восстановить магазин «${shop.name}» и снова открыть приём заказов?`
                            }
                            pendingLabel="Применение..."
                          >
                            {shop.isActive ? "Отключить" : "Восстановить"}
                          </ConfirmActionButton>
                        </form>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Подписки</CardTitle>
        </CardHeader>
        <CardContent>
          <>
            <div className="grid gap-3 md:hidden">
              {subscriptions.length > 0 ? (
                subscriptions.map((subscription) => (
                  <article key={subscription.id} className="panel-muted grid gap-2 p-4">
                    <p className="text-sm">
                      <span className="font-medium">Магазин:</span> {subscription.shopId}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Тариф: {getPlanLabel(subscription.plan)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Статус: {getSubscriptionStatusLabel(subscription.status)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      До:{" "}
                      {subscription.currentPeriodEnd
                        ? subscription.currentPeriodEnd.toLocaleDateString("ru-RU")
                        : "—"}
                    </p>
                  </article>
                ))
              ) : (
                <div className="rounded-[1.2rem] border border-dashed border-border bg-white/82 px-4 py-8 text-center">
                  <p className="text-sm font-semibold">Подписок пока нет</p>
                </div>
              )}
            </div>

            <div className="hidden md:block">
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
                  {subscriptions.map((subscription) => (
                    <TableRow key={subscription.id}>
                      <TableCell>{subscription.shopId}</TableCell>
                      <TableCell>{getPlanLabel(subscription.plan)}</TableCell>
                      <TableCell>{getSubscriptionStatusLabel(subscription.status)}</TableCell>
                      <TableCell>
                        {subscription.currentPeriodEnd
                          ? subscription.currentPeriodEnd.toLocaleDateString("ru-RU")
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        </CardContent>
      </Card>
    </div>
  );
}
