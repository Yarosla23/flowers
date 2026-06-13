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
          <section className="panel-muted grid gap-5 p-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="telegramChatId">ID чата Telegram</Label>
              <Input
                id="telegramChatId"
                name="telegramChatId"
                defaultValue={settings?.telegramChatId ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="telegramHandle">Имя пользователя в Telegram</Label>
              <Input
                id="telegramHandle"
                name="telegramHandle"
                defaultValue={settings?.telegramHandle ?? ""}
              />
            </div>
          </section>

          <section className="panel-muted grid gap-5 p-4 md:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="supportPhone">Телефон для связи</Label>
              <Input
                id="supportPhone"
                name="supportPhone"
                defaultValue={settings?.supportPhone ?? ""}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="supportUrl">Ссылка для связи</Label>
              <Input
                id="supportUrl"
                name="supportUrl"
                defaultValue={settings?.supportUrl ?? ""}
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
                defaultValue={settings?.deliveryFee != null ? Number(settings.deliveryFee) : 0}
              />
            </div>
            <div className="flex items-end md:justify-end">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="checkoutEnabled"
                  defaultChecked={settings?.checkoutEnabled ?? true}
                />
                Принимать заказы
              </label>
            </div>
          </section>

          <div className="panel-muted grid gap-2 p-4">
            <Label htmlFor="heroTitle">Заголовок витрины</Label>
            <Input id="heroTitle" name="heroTitle" defaultValue={settings?.heroTitle ?? ""} />
          </div>
          <div className="panel-muted grid gap-2 p-4">
            <Label htmlFor="heroSubtitle">Подзаголовок витрины</Label>
            <Textarea
              id="heroSubtitle"
              name="heroSubtitle"
              defaultValue={settings?.heroSubtitle ?? ""}
            />
          </div>

          <ActionMessage state={state} />
          <SubmitButton>Сохранить настройки</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
