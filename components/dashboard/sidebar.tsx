"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Package,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Tag,
  Users,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard",             label: "Обзор",      Icon: LayoutDashboard },
  { href: "/dashboard/products",    label: "Товары",     Icon: Package },
  { href: "/dashboard/categories",  label: "Категории",  Icon: Tag },
  { href: "/dashboard/orders",      label: "Заказы",     Icon: ShoppingCart },
  { href: "/dashboard/customers",   label: "Клиенты",    Icon: Users },
  { href: "/dashboard/billing",     label: "Подписка",   Icon: CreditCard },
  { href: "/dashboard/settings",    label: "Настройки",  Icon: Settings },
];

export function DashboardSidebar({
  shopName,
  isSuperAdmin,
}: {
  shopName?: string;
  isSuperAdmin?: boolean;
}) {
  const path = usePathname();

  return (
    <aside className="flex w-full flex-col gap-1 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-sm lg:sticky lg:top-24">
      {/* Logo + shop name */}
      <div className="mb-3 flex items-center justify-between gap-2 px-2 pt-1">
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold leading-tight text-foreground">
            Витрина
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {shopName ?? "Нет магазина"}
          </p>
        </div>
        <ThemeToggle />
      </div>

      {/* Nav */}
      <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {NAV.map(({ href, label, Icon }) => {
          const active = path === href || (href !== "/dashboard" && path.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground/70")} />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          );
        })}

        {isSuperAdmin && (
          <Link
            href="/dashboard/admin"
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              path === "/dashboard/admin"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">Платформа</span>
          </Link>
        )}
      </nav>
    </aside>
  );
}
