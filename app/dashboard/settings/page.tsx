import { SettingsForm } from "@/components/forms/settings-form";
import { requireShopMembership } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardSettingsPage() {
  const membership = await requireShopMembership();
  const settings = await prisma.shopSettings.findUnique({
    where: { shopId: membership.shopId },
  });

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Коммуникация и витрина</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Настройки магазина</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Обновите контакты, правила доставки и контент верхнего блока витрины.
        </p>
      </section>
      <SettingsForm settings={settings} />
    </div>
  );
}
