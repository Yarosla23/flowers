import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { hasFullAccessOverride } from "@/lib/access";
import { getEffectiveSubscriptionStatus } from "@/lib/billing";
import { requireShopMembership, requireUser } from "@/lib/auth";
import { getDashboardMetrics, getShopOrders } from "@/lib/queries";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { formatMoney } from "@/lib/utils";

export default async function DashboardOverviewPage() {
  const user = await requireUser();
  const membership = await requireShopMembership();
  const supabase = await getSupabaseServerClient();
  const [metrics, orders, { data: subscription }] = await Promise.all([
    getDashboardMetrics(membership.shop_id),
    getShopOrders(membership.shop_id),
    supabase.from("subscriptions").select("*").eq("shop_id", membership.shop_id).maybeSingle(),
  ]);
  const effectiveStatus = getEffectiveSubscriptionStatus(
    subscription?.status,
    hasFullAccessOverride(user.email),
  );

  return (
    <div className="grid gap-6">
      {subscription && effectiveStatus !== "active" && effectiveStatus !== "trialing" ? (
        <Card className="border-destructive/25 bg-destructive/5">
          <CardContent className="p-5 text-sm text-destructive">
            Подписка неактивна. Новые заказы должны быть отключены до восстановления оплаты.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Всего заказов" value={String(metrics.totalOrders)} />
        <StatCard label="Выручка" value={formatMoney(metrics.revenue)} />
        <StatCard label="Активные товары" value={String(metrics.activeProducts)} />
        <StatCard label="Новые клиенты" value={String(metrics.newCustomers)} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Последние заказы</CardTitle>
            <p className="text-sm text-muted-foreground">
              Быстрый срез по последним заказам клиентов.
            </p>
          </div>
          <Link href="/dashboard/orders" className="text-sm font-semibold text-primary">
            Смотреть все
          </Link>
        </CardHeader>
        <CardContent>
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
              {orders.slice(0, 5).map((order) => (
                <TableRow key={order.id}>
                  <TableCell>#{order.order_number}</TableCell>
                  <TableCell>{order.delivery_name}</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>{formatMoney(Number(order.total), order.currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
