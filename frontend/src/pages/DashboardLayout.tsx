import { ExternalLink } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { useMe, useLogout } from "@/hooks/api/use-auth";
import { useMyShops } from "@/hooks/api/use-shop";
import { cn } from "@/lib/utils";

export default function DashboardLayout() {
  return (
    <AuthGuard>
      <DashboardLayoutContent />
    </AuthGuard>
  );
}

function DashboardLayoutContent() {
  const { data: user } = useMe();
  const { data: shops } = useMyShops();
  const logout = useLogout();

  const shop = shops?.[0]?.shop;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container flex h-14 items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {user?.full_name ?? user?.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {shop?.name ?? "Магазин не создан"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {shop?.slug && (
              <Link
                to={`/shop/${shop.slug}`}
                target="_blank"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
              >
                Витрина
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <Button variant="ghost" size="sm" onClick={logout}>
              Выйти
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="grid items-start gap-5 lg:grid-cols-[220px_1fr]">
          <DashboardSidebar shopName={shop?.name} isSuperAdmin={user?.is_super_admin} />
          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
