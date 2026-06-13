import { SettingsForm } from "@/components/forms/settings-form";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { useShopSettings } from "@/hooks/api/use-shop";
import { useRequireShop } from "@/hooks/use-current-shop";

export default function SettingsPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: settings, isLoading: settingsLoading } = useShopSettings(shopId ?? "", !!shopId);

  if (shopLoading || settingsLoading || !shopId) {
    return <AppLoadingScreen />;
  }

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Коммуникация и витрина</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Настройки магазина</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Обновите контакты, правила доставки и контент верхнего блока витрины.
        </p>
      </section>
      <SettingsForm shopId={shopId} settings={settings ?? null} />
    </div>
  );
}
