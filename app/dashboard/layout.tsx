export const dynamic = "force-dynamic";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { signOutAction } from "@/actions/auth";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { hasFullAccessOverride } from "@/lib/access";
import { getCurrentProfile, getCurrentShopMembership, requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const [profile, membership] = await Promise.all([
    getCurrentProfile(user.id),
    getCurrentShopMembership(user.id),
  ]);
  const hasFullAccess = hasFullAccessOverride(user.email);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container flex h-14 items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {profile?.name ?? user.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {membership?.shop?.name ?? "Магазин не создан"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {membership?.shop?.slug && (
              <Link
                href={`/shop/${membership.shop.slug}`}
                target="_blank"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
              >
                Витрина
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <form action={signOutAction}>
              <Button variant="ghost" size="sm">Выйти</Button>
            </form>
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="grid items-start gap-5 lg:grid-cols-[220px_1fr]">
          <DashboardSidebar
            shopName={membership?.shop?.name}
            isSuperAdmin={profile?.isSuperAdmin || hasFullAccess}
          />
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
