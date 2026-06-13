import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { OrderStatusControl } from "@/components/dashboard/order-status-control";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatMoney } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/domain";

type OrdersWorkspaceProps = {
  shopId: string;
  orders: Order[];
};

const statusTabs: Array<{ value: "all" | OrderStatus; label: string }> = [
  { value: "all", label: "Все" },
  { value: "pending", label: "Ожидают" },
  { value: "confirmed", label: "Подтверждены" },
  { value: "in_delivery", label: "В доставке" },
  { value: "completed", label: "Завершены" },
  { value: "cancelled", label: "Отменены" },
];

function getSearchSource(order: Order) {
  return [
    String(order.order_number),
    order.delivery_name,
    order.delivery_phone,
    order.delivery_address,
    order.delivery_note ?? "",
    order.items.map((item) => item.title).join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

export function OrdersWorkspace({ shopId, orders }: OrdersWorkspaceProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const counters = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      inDelivery: orders.filter((order) => order.status === "in_delivery").length,
      completed: orders.filter((order) => order.status === "completed").length,
    };
  }, [orders]);

  const statusCounts = useMemo(() => {
    return {
      all: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      confirmed: orders.filter((order) => order.status === "confirmed").length,
      in_delivery: orders.filter((order) => order.status === "in_delivery").length,
      completed: orders.filter((order) => order.status === "completed").length,
      cancelled: orders.filter((order) => order.status === "cancelled").length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (!normalizedSearch) {
        return true;
      }
      return getSearchSource(order).includes(normalizedSearch);
    });
  }, [orders, search, statusFilter]);

  const hasActiveFilters = statusFilter !== "all" || search.trim() !== "";

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Всего</p>
          <p className="mt-2 font-display text-3xl font-semibold">{counters.total}</p>
        </div>
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Ожидают</p>
          <p className="mt-2 font-display text-3xl font-semibold">{counters.pending}</p>
        </div>
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">В доставке</p>
          <p className="mt-2 font-display text-3xl font-semibold">{counters.inDelivery}</p>
        </div>
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Завершены</p>
          <p className="mt-2 font-display text-3xl font-semibold">{counters.completed}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle>Рабочая очередь</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Номер, клиент, телефон, адрес или товар"
                className="pl-10 pr-11"
              />
              {search ? (
                <button
                  type="button"
                  aria-label="Очистить поиск"
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent/65 hover:text-foreground"
                  onClick={() => setSearch("")}
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11 rounded-2xl px-4"
              disabled={!hasActiveFilters}
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
            >
              Сбросить фильтры
            </Button>
          </div>

          <div className="-mx-2 flex gap-2 overflow-x-auto px-2 pb-1">
            {statusTabs.map((tab) => {
              const isActive = statusFilter === tab.value;
              const count = statusCounts[tab.value as keyof typeof statusCounts];

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={
                    isActive
                      ? "shrink-0 rounded-full border border-primary bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                      : "shrink-0 rounded-full border border-border bg-white/84 px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary/35 hover:bg-accent/50"
                  }
                >
                  {tab.label} · {count}
                </button>
              );
            })}
          </div>

          {filteredOrders.length > 0 ? (
            <>
              <div className="grid gap-3 md:hidden">
                {filteredOrders.map((order) => (
                  <article key={order.id} className="panel-muted grid gap-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">#{order.order_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.created_at).toLocaleString("ru-RU")}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>

                    <div className="grid gap-1">
                      <p className="font-medium">{order.delivery_name}</p>
                      <p className="text-sm text-muted-foreground">{order.delivery_phone}</p>
                    </div>

                    <div className="grid gap-1 text-sm">
                      <p>{order.delivery_address}</p>
                      {order.delivery_at ? (
                        <p className="text-muted-foreground">
                          Доставка: {new Date(order.delivery_at).toLocaleString("ru-RU")}
                        </p>
                      ) : null}
                      {order.delivery_note ? (
                        <p className="text-muted-foreground">Комментарий: {order.delivery_note}</p>
                      ) : null}
                    </div>

                    <div className="grid gap-1">
                      {order.items.map((item) => (
                        <p key={item.id} className="text-sm">
                          {item.title} x{item.quantity}
                        </p>
                      ))}
                    </div>

                    <OrderStatusControl
                      key={`${order.id}:${order.status}`}
                      shopId={shopId}
                      orderId={order.id}
                      status={order.status}
                    />

                    <p className="text-base font-semibold">
                      {formatMoney(Number(order.total), order.currency)}
                    </p>
                  </article>
                ))}
              </div>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Заказ</TableHead>
                      <TableHead>Клиент</TableHead>
                      <TableHead>Доставка</TableHead>
                      <TableHead>Состав</TableHead>
                      <TableHead>Статус</TableHead>
                      <TableHead>Изменить</TableHead>
                      <TableHead>Сумма</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>
                          <div className="grid gap-1">
                            <p className="font-medium">#{order.order_number}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleString("ru-RU")}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.delivery_name}</p>
                            <p className="text-sm text-muted-foreground">{order.delivery_phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="grid gap-1 text-sm">
                            <p>{order.delivery_address}</p>
                            {order.delivery_at ? (
                              <p className="text-muted-foreground">
                                Доставка: {new Date(order.delivery_at).toLocaleString("ru-RU")}
                              </p>
                            ) : null}
                            {order.delivery_note ? (
                              <p className="text-muted-foreground">
                                Комментарий: {order.delivery_note}
                              </p>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="grid gap-1">
                            {order.items.map((item) => (
                              <p key={item.id} className="text-sm">
                                {item.title} x{item.quantity}
                              </p>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <OrderStatusBadge status={order.status} />
                        </TableCell>
                        <TableCell>
                          <OrderStatusControl
                            key={`${order.id}:${order.status}`}
                            shopId={shopId}
                            orderId={order.id}
                            status={order.status}
                          />
                        </TableCell>
                        <TableCell>{formatMoney(Number(order.total), order.currency)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <div className="rounded-[1.2rem] border border-dashed border-border bg-white/82 px-4 py-8 text-center">
              <p className="text-sm font-semibold">Ничего не найдено</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Измените фильтры или очистите поиск, чтобы вернуть полный список заказов.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
