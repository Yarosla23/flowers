export const dynamic = "force-dynamic";

import Link from "next/link";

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
    <div className="min-h-screen bg-[#fffaf8]">
      <div className="container py-6">
        <div className="panel-muted mb-6 flex flex-wrap items-start justify-between gap-4 px-5 py-5">
          <div className="space-y-2">
            <p className="eyebrow-label">Панель магазина</p>
            <h1 className="font-display text-3xl font-semibold leading-none sm:text-4xl">
              {profile?.name ?? user.email}
            </h1>
            <p className="text-sm text-muted-foreground">
              {membership?.shop?.name
                ? `Текущий магазин: ${membership.shop.name}`
                : "Завершите настройку магазина, чтобы открыть витрину и начать принимать заказы."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {membership?.shop?.slug ? (
              <Link
                href={`/shop/${membership.shop.slug}`}
                className={cn(buttonVariants({ variant: "outline" }), "min-h-10")}
              >
                Открыть витрину
              </Link>
            ) : null}
            <form action={signOutAction}>
              <Button variant="ghost" className="min-h-10">
                Выйти
              </Button>
            </form>
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
          <DashboardSidebar
            shopName={membership?.shop?.name}
            isSuperAdmin={profile?.isSuperAdmin || hasFullAccess}
          />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
