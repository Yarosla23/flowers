import { ArrowRight, PackagePlus, Settings2, Truck } from "lucide-react";
import { Link } from "react-router-dom";

import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDashboardAnalytics, useDashboardMetrics } from "@/hooks/api/use-dashboard";
import { useOrders } from "@/hooks/api/use-orders";
import { useSubscription } from "@/hooks/api/use-billing";
import { useRequireShop } from "@/hooks/use-current-shop";
import { formatMoney } from "@/lib/utils";

function getDeltaPercent(current: number, previous: number) {
  if (current === 0 && previous === 0) {
    return 0;
  }
  if (previous === 0) {
    return 100;
  }
  return ((current - previous) / previous) * 100;
}

function formatTrend(current: number, previous: number) {
  const delta = getDeltaPercent(current, previous);
  const rounded = Math.abs(delta) >= 10 ? delta.toFixed(0) : delta.toFixed(1);
  const sign = delta > 0 ? "+" : "";
  const tone = delta >= 0 ? "text-success" : "text-destructive";

  return {
    label: `${sign}${rounded}% к прошлому периоду`,
    tone,
  };
}

export default function DashboardPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: metrics, isLoading: metricsLoading } = useDashboardMetrics(shopId ?? "", !!shopId);
  const { data: analytics, isLoading: analyticsLoading } = useDashboardAnalytics(shopId ?? "", 14, !!shopId);
  const { data: orders, isLoading: ordersLoading } = useOrders(shopId ?? "", !!shopId);
  const { data: subscription } = useSubscription(shopId ?? "", !!shopId);

  if (shopLoading || metricsLoading || analyticsLoading || ordersLoading || !metrics || !analytics) {
    return <AppLoadingScreen />;
  }

  const recentOrders = (orders ?? []).slice(0, 5);
  const pendingRecentOrders = recentOrders.filter((order) => order.status === "pending").length;
  const inDeliveryRecentOrders = recentOrders.filter((order) => order.status === "in_delivery").length;
  const completedRecentOrders = recentOrders.filter((order) => order.status === "completed").length;
  const completionRate =
    analytics.totals.orders > 0
      ? Math.round((analytics.totals.completed / analytics.totals.orders) * 100)
      : 0;
  const revenueTrend = formatTrend(analytics.totals.revenue, analytics.previous_revenue);
  const ordersTrend = formatTrend(analytics.totals.orders, analytics.previous_orders);
  const averageCheckTrend = formatTrend(analytics.average_check, analytics.average_check);
  const maxDailyRevenue = Math.max(...analytics.days.map((day) => day.revenue), 0);
  const bestDay = analytics.days.reduce<(typeof analytics.days)[number] | null>((best, day) => {
    if (!best || day.revenue > best.revenue) {
      return day;
    }
    return best;
  }, null);

  const subscriptionInactive =
    subscription && subscription.status !== "active" && subscription.status !== "trialing";

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-foreground">Состояние магазина</h1>
        <p className="mt-1 text-sm text-muted-foreground">Быстрый срез по заказам, выручке и активности каталога.</p>
      </div>

      {subscriptionInactive ? (
        <Card className="border-destructive/25 bg-destructive/5">
          <CardContent className="p-5 text-sm text-destructive">
            Подписка неактивна. Новые заказы должны быть отключены до восстановления оплаты.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Всего заказов" value={String(metrics.total_orders)} />
        <StatCard label="Выручка" value={formatMoney(metrics.revenue)} />
        <StatCard label="Активные товары" value={String(metrics.active_products)} />
        <StatCard label="Новые клиенты" value={String(metrics.new_customers)} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-primary/15 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle>Динамика за {analytics.period_days} дней</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Выручка за период
              </p>
              <p className="mt-1 text-xl font-semibold">
                {formatMoney(analytics.totals.revenue, analytics.currency)}
              </p>
              <p className={`text-sm ${revenueTrend.tone}`}>{revenueTrend.label}</p>
            </div>

            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Заказы за период
              </p>
              <p className="mt-1 text-xl font-semibold">{analytics.totals.orders}</p>
              <p className={`text-sm ${ordersTrend.tone}`}>{ordersTrend.label}</p>
            </div>

            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Средний чек
              </p>
              <p className="mt-1 text-xl font-semibold">
                {formatMoney(analytics.average_check, analytics.currency)}
              </p>
              <p className={`text-sm ${averageCheckTrend.tone}`}>{averageCheckTrend.label}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Качество потока заказов</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              Выполнено заказов: <span className="font-semibold">{completionRate}%</span>
            </div>
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              Подтверждения в ожидании:{" "}
              <span className="font-semibold">{analytics.totals.pending}</span>
            </div>
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              В доставке сейчас: <span className="font-semibold">{analytics.totals.in_delivery}</span>
            </div>
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              Отменено: <span className="font-semibold">{analytics.totals.cancelled}</span>
            </div>
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              Источник заказов: Telegram{" "}
              <span className="font-semibold">{analytics.source_telegram}</span> / Ручные{" "}
              <span className="font-semibold">{analytics.source_manual}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Выручка по дням</CardTitle>
          <p className="text-sm text-muted-foreground">
            Дневной срез за последние {analytics.period_days} дней. Пик:{" "}
            <span className="font-medium text-foreground">
              {bestDay ? `${bestDay.label} (${formatMoney(bestDay.revenue, analytics.currency)})` : "—"}
            </span>
          </p>
        </CardHeader>
        <CardContent className="grid gap-2">
          {analytics.days.map((day) => {
            const widthPercent = maxDailyRevenue > 0 ? (day.revenue / maxDailyRevenue) * 100 : 0;
            const safeWidthPercent = day.revenue > 0 ? Math.max(widthPercent, 4) : 0;

            return (
              <div key={day.key} className="grid grid-cols-[4.3rem_1fr_auto_auto] items-center gap-3">
                <p className="text-sm text-muted-foreground">{day.label}</p>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${safeWidthPercent}%` }}
                  />
                </div>
                <p className="text-sm font-medium">{day.orders}</p>
                <p className="text-sm text-muted-foreground">
                  {formatMoney(day.revenue, analytics.currency)}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-primary/15 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle>Фокус по заказам</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-foreground/85">
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              В последних заказах ожидают подтверждения:{" "}
              <span className="font-semibold">{pendingRecentOrders}</span>
            </div>
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              Сейчас в доставке: <span className="font-semibold">{inDeliveryRecentOrders}</span>
            </div>
            <div className="rounded-[1rem] border border-border bg-muted/40 px-4 py-3">
              Завершено недавно: <span className="font-semibold">{completedRecentOrders}</span>
            </div>
            <Link to="/dashboard/orders" className="inline-flex items-center gap-2 font-semibold text-primary">
              Открыть очередь заказов
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <Link
              to="/dashboard/products/new"
              className="flex items-center justify-between rounded-[1rem] border border-border bg-muted/40 px-4 py-3 transition hover:border-primary/30 hover:bg-accent"
            >
              <div className="flex items-center gap-3">
                <PackagePlus className="h-4 w-4 text-primary" />
                <span>Добавить новую карточку</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link
              to="/dashboard/orders"
              className="flex items-center justify-between rounded-[1rem] border border-border bg-muted/40 px-4 py-3 transition hover:border-primary/30 hover:bg-accent"
            >
              <div className="flex items-center gap-3">
                <Truck className="h-4 w-4 text-primary" />
                <span>Обновить статусы заказов</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
            <Link
              to="/dashboard/settings"
              className="flex items-center justify-between rounded-[1rem] border border-border bg-muted/40 px-4 py-3 transition hover:border-primary/30 hover:bg-accent"
            >
              <div className="flex items-center gap-3">
                <Settings2 className="h-4 w-4 text-primary" />
                <span>Проверить настройки витрины</span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
          <div>
            <CardTitle>Последние заказы</CardTitle>
            <p className="text-sm text-muted-foreground">
              Быстрый срез по последним заказам клиентов.
            </p>
          </div>
          <Link to="/dashboard/orders" className="text-sm font-semibold text-primary">
            Смотреть все
          </Link>
        </CardHeader>
        <CardContent>
          {recentOrders.length > 0 ? (
            <>
              <div className="grid gap-3 md:hidden">
                {recentOrders.map((order) => (
                  <div key={order.id} className="grid gap-2 rounded-[1.2rem] border border-border bg-muted/30 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">#{order.order_number}</p>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">{order.delivery_name}</p>
                    <p className="text-sm font-semibold">
                      {formatMoney(Number(order.total), order.currency)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Заказ</TableHead>
                      <TableHead>Клиент</TableHead>
                      <TableHead>Статус</TableHead>
                      <TableHead>Сумма</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">#{order.order_number}</TableCell>
                        <TableCell>{order.delivery_name}</TableCell>
                        <TableCell>
                          <OrderStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell>{formatMoney(Number(order.total), order.currency)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <div className="rounded-[1.2rem] border border-dashed border-border bg-muted/30 px-4 py-8 text-center">
              <p className="text-sm font-semibold">Пока нет заказов</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Когда клиенты начнут оформлять покупки, здесь появится их список.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
