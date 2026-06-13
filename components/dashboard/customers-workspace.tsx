"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type CustomerRecord = {
  id: string;
  name: string;
  phone: string;
  totalOrders: number;
  lastOrderAt: Date | null;
};

type CustomersWorkspaceProps = {
  customers: CustomerRecord[];
};

type SortMode = "recent" | "orders_desc" | "name_asc";

export function CustomersWorkspace({ customers }: CustomersWorkspaceProps) {
  const [search, setSearch] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");

  const metrics = useMemo(() => {
    return {
      total: customers.length,
      repeat: customers.filter((customer) => customer.totalOrders >= 2).length,
      withOrders: customers.filter((customer) => customer.totalOrders > 0).length,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const base = customers.filter((customer) => {
      if (!normalizedSearch) {
        return true;
      }

      return `${customer.name} ${customer.phone}`.toLowerCase().includes(normalizedSearch);
    });

    return [...base].sort((a, b) => {
      if (sortMode === "name_asc") {
        return a.name.localeCompare(b.name, "ru");
      }
      if (sortMode === "orders_desc") {
        return b.totalOrders - a.totalOrders;
      }

      const timeA = a.lastOrderAt ? a.lastOrderAt.getTime() : 0;
      const timeB = b.lastOrderAt ? b.lastOrderAt.getTime() : 0;
      return timeB - timeA;
    });
  }, [customers, search, sortMode]);

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Всего</p>
          <p className="mt-2 font-display text-3xl font-semibold">{metrics.total}</p>
        </div>
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Повторные</p>
          <p className="mt-2 font-display text-3xl font-semibold">{metrics.repeat}</p>
        </div>
        <div className="panel-muted p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">С заказами</p>
          <p className="mt-2 font-display text-3xl font-semibold">{metrics.withOrders}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle>Клиентская база</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Поиск по имени или телефону"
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

            <select
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              className="h-11 rounded-2xl border border-border bg-white px-4 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="recent">Сначала последние</option>
              <option value="orders_desc">Больше заказов</option>
              <option value="name_asc">По имени (А-Я)</option>
            </select>

            <Button type="button" variant="ghost" size="sm" className="min-h-11 rounded-2xl px-4" onClick={() => setSearch("")} disabled={!search}>
              Сбросить
            </Button>
          </div>

          {filteredCustomers.length > 0 ? (
            <>
              <div className="grid gap-3 md:hidden">
                {filteredCustomers.map((customer) => (
                  <article key={customer.id} className="panel-muted grid gap-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium">{customer.name}</p>
                      <span className="rounded-full border border-border/70 bg-white px-2.5 py-1 text-xs font-semibold">
                        {customer.totalOrders}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{customer.phone}</p>
                    <p className="text-sm text-muted-foreground">
                      Последний заказ:{" "}
                      {customer.lastOrderAt
                        ? customer.lastOrderAt.toLocaleString("ru-RU")
                        : "—"}
                    </p>
                  </article>
                ))}
              </div>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Имя</TableHead>
                      <TableHead>Телефон</TableHead>
                      <TableHead>Всего заказов</TableHead>
                      <TableHead>Последний заказ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCustomers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.phone}</TableCell>
                        <TableCell>{customer.totalOrders}</TableCell>
                        <TableCell>
                          {customer.lastOrderAt
                            ? customer.lastOrderAt.toLocaleString("ru-RU")
                            : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <div className="rounded-[1.2rem] border border-dashed border-border bg-white/82 px-4 py-8 text-center">
              <p className="text-sm font-semibold">Клиенты не найдены</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Попробуйте другой запрос или очистите фильтры.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
