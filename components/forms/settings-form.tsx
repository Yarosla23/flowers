"use client";

import { useActionState } from "react";

import { updateShopSettingsAction } from "@/actions/settings";
import { ActionMessage } from "@/components/forms/action-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ShopSettings } from "@/types/domain";

const initialState = {};

export function SettingsForm({ settings }: { settings: ShopSettings | null }) {
  const [state, formAction] = useActionState(updateShopSettingsAction, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Настройки магазина</CardTitle>
        <CardDescription>
          Настройте оформление заказа, Telegram-уведомления, контакты и текст на витрине.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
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
          </div>

          <div className="grid gap-5 md:grid-cols-3">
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
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="deliveryFee">Стоимость доставки</Label>
              <Input
                id="deliveryFee"
                name="deliveryFee"
                type="number"
                step="0.01"
                min="0"
                defaultValue={settings?.delivery_fee ?? 0}
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="checkoutEnabled"
                  defaultChecked={settings?.checkout_enabled ?? true}
                />
                Принимать заказы
              </label>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="heroTitle">Заголовок витрины</Label>
            <Input id="heroTitle" name="heroTitle" defaultValue={settings?.hero_title ?? ""} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="heroSubtitle">Подзаголовок витрины</Label>
            <Textarea
              id="heroSubtitle"
              name="heroSubtitle"
              defaultValue={settings?.hero_subtitle ?? ""}
            />
          </div>

          <ActionMessage state={state} />
          <SubmitButton>Сохранить настройки</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
