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
    <aside className="w-full overflow-hidden rounded-[1.75rem] border border-white/75 bg-white/92 p-5 shadow-bloom lg:sticky lg:top-24 lg:w-72">
      <div className="mb-7 space-y-1">
        <p className="font-display text-[2rem] font-semibold leading-none">FlowerSaaS</p>
        <p className="text-sm leading-6 text-muted-foreground">
          {shopName ?? "Создайте свой первый магазин"}
        </p>
      </div>

      <p className="eyebrow-label mb-3">Разделы</p>
      <nav className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:grid lg:overflow-visible lg:px-0 lg:pb-0">
        {dashboardNavigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-medium transition lg:whitespace-normal",
              currentPath === item.href || currentPath.startsWith(`${item.href}/`)
                ? "bg-secondary/80 text-foreground shadow-[inset_0_0_0_1px_rgba(126,166,117,0.24)]"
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
              "shrink-0 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-medium transition lg:whitespace-normal",
              currentPath === "/dashboard/admin"
                ? "bg-secondary/80 text-foreground shadow-[inset_0_0_0_1px_rgba(126,166,117,0.24)]"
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
