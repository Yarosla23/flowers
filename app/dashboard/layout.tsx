export const dynamic = "force-dynamic";

import Link from "next/link";

import { signOutAction } from "@/actions/auth";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { hasFullAccessOverride } from "@/lib/access";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { getDashboardContext } from "@/lib/queries";
import { cn } from "@/lib/utils";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const [profile, context] = await Promise.all([
    getCurrentProfile(user.id),
    getDashboardContext(),
  ]);
  const hasFullAccess = hasFullAccessOverride(user.email);

  return (
    <div className="min-h-screen bg-[#fffaf8]">
      <div className="container py-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">С возвращением</p>
            <h1 className="font-display text-4xl font-semibold">
              {profile?.full_name ?? user.email}
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            {context?.shops?.slug ? (
              <Link
                href={`/shop/${context.shops.slug}`}
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Открыть витрину
              </Link>
            ) : null}
            <form action={signOutAction}>
              <Button variant="ghost">Выйти</Button>
            </form>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <DashboardSidebar
            shopName={context?.shops?.name}
            isSuperAdmin={profile?.is_super_admin || hasFullAccess}
          />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
