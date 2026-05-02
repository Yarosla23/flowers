"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { dashboardNavigation } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function DashboardSidebar({
  shopName,
  isSuperAdmin,
}: {
  shopName?: string;
  isSuperAdmin?: boolean;
}) {
  const currentPath = usePathname();

  return (
    <aside className="w-full rounded-[1.75rem] border border-white/70 bg-white/90 p-5 shadow-bloom lg:w-72">
      <div className="mb-8">
        <p className="font-display text-3xl font-semibold">FlowerSaaS</p>
        <p className="text-sm text-muted-foreground">{shopName ?? "Создайте свой первый магазин"}</p>
      </div>

      <nav className="grid gap-2">
        {dashboardNavigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-2xl px-4 py-3 text-sm font-medium transition",
              currentPath === item.href || currentPath.startsWith(`${item.href}/`)
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        ))}

        {isSuperAdmin ? (
          <Link
            href="/dashboard/admin"
            className={cn(
              "rounded-2xl px-4 py-3 text-sm font-medium transition",
              currentPath === "/dashboard/admin"
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
            )}
          >
            Админка платформы
          </Link>
        ) : null}
      </nav>
    </aside>
  );
}
