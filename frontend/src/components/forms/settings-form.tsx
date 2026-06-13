import { useState, type FormEvent } from "react";

import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateShopSettings } from "@/hooks/api/use-shop";
import { getErrorMessage } from "@/lib/errors";
import { settingsSchema } from "@/lib/validators/shops";
import type { ShopSettings } from "@/types/domain";

export function SettingsForm({ settings, shopId }: { settings: ShopSettings | null; shopId: string }) {
  const updateSettingsMutation = useUpdateShopSettings(shopId);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const formData = new FormData(event.currentTarget);

    const parsed = settingsSchema.safeParse({
      telegramChatId: formData.get("telegramChatId"),
      supportPhone: formData.get("supportPhone"),
      supportUrl: formData.get("supportUrl"),
      telegramHandle: formData.get("telegramHandle"),
      deliveryFee: formData.get("deliveryFee"),
      currency: formData.get("currency"),
      checkoutEnabled: formData.get("checkoutEnabled") === "on",
      heroTitle: formData.get("heroTitle"),
      heroSubtitle: formData.get("heroSubtitle"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Проверьте настройки магазина.");
      return;
    }

    try {
      await updateSettingsMutation.mutateAsync({
        telegram_chat_id: parsed.data.telegramChatId ? parsed.data.telegramChatId : null,
        support_phone: parsed.data.supportPhone ? parsed.data.supportPhone : null,
        support_url: parsed.data.supportUrl ? parsed.data.supportUrl : null,
        telegram_handle: parsed.data.telegramHandle ? parsed.data.telegramHandle : null,
        delivery_fee: parsed.data.deliveryFee,
        currency: parsed.data.currency,
        checkout_enabled: parsed.data.checkoutEnabled,
        hero_title: parsed.data.heroTitle ? parsed.data.heroTitle : null,
        hero_subtitle: parsed.data.heroSubtitle ? parsed.data.heroSubtitle : null,
      });

      setSuccess("Настройки сохранены.");
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Не удалось сохранить настройки."));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Настройки магазина</CardTitle>
        <CardDescription>
          Настройте оформление заказа, Telegram-уведомления, контакты и текст на витрине.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <section className="panel-muted grid gap-5 p-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="telegramChatId">ID чата Telegram</Label>
              <Input
                id="telegramChatId"
                name="telegramChatId"
                defaultValue={settings?.telegram_chat_id ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="telegramHandle">Имя пользователя в Telegram</Label>
              <Input
                id="telegramHandle"
                name="telegramHandle"
                defaultValue={settings?.telegram_handle ?? ""}
              />
            </div>
          </section>

          <section className="panel-muted grid gap-5 p-4 md:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="supportPhone">Телефон для связи</Label>
              <Input
                id="supportPhone"
                name="supportPhone"
                defaultValue={settings?.support_phone ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="supportUrl">Ссылка для связи</Label>
              <Input
                id="supportUrl"
                name="supportUrl"
                defaultValue={settings?.support_url ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="currency">Валюта</Label>
              <Input id="currency" name="currency" defaultValue={settings?.currency ?? "RUB"} />
            </div>
          </section>

          <section className="panel-muted grid gap-5 p-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="deliveryFee">Стоимость доставки</Label>
              <Input
                id="deliveryFee"
                name="deliveryFee"
                type="number"
                step="0.01"
                min="0"
                defaultValue={settings?.delivery_fee != null ? Number(settings.delivery_fee) : 0}
              />
            </div>
            <div className="flex items-end md:justify-end">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="checkoutEnabled"
                  defaultChecked={settings?.checkout_enabled ?? true}
                />
                Принимать заказы
              </label>
            </div>
          </section>

          <div className="panel-muted grid gap-2 p-4">
            <Label htmlFor="heroTitle">Заголовок витрины</Label>
            <Input id="heroTitle" name="heroTitle" defaultValue={settings?.hero_title ?? ""} />
          </div>
          <div className="panel-muted grid gap-2 p-4">
            <Label htmlFor="heroSubtitle">Подзаголовок витрины</Label>
            <Textarea
              id="heroSubtitle"
              name="heroSubtitle"
              defaultValue={settings?.hero_subtitle ?? ""}
            />
          </div>

          <ActionMessage error={error} success={success} />
          <SubmitButton pending={updateSettingsMutation.isPending}>Сохранить настройки</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
