"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type CheckoutFormProps = {
  shopSlug: string;
  items: Array<{ productId: string; quantity: number }>;
  disabled?: boolean;
  onSuccess: () => void;
};

export function CheckoutForm({
  shopSlug,
  items,
  disabled,
  onSuccess,
}: CheckoutFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<number | null>(null);

  return (
    <form
      className="grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (disabled) {
          toast.error("Оформление заказов сейчас отключено для этого магазина.");
          return;
        }

        const form = event.currentTarget;
        const formData = new FormData(form);
        setSubmittedOrderNumber(null);
        setIsSubmitting(true);

        try {
          const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              shopSlug,
              customerName: formData.get("customerName"),
              phone: formData.get("phone"),
              deliveryAddress: formData.get("deliveryAddress"),
              note: formData.get("note"),
              deliveryAt: formData.get("deliveryAt"),
              items,
            }),
          });

          const data = (await response.json()) as { error?: string; orderNumber?: number };

          if (!response.ok) {
            toast.error(data.error ?? "Не удалось оформить заказ.");
            return;
          }

          setSubmittedOrderNumber(data.orderNumber ?? null);
          toast.success(
            data.orderNumber
              ? `Заказ №${data.orderNumber} оформлен. Магазин свяжется с вами для подтверждения.`
              : "Заказ оформлен. Магазин свяжется с вами для подтверждения.",
          );
          form.reset();
          onSuccess();
        } catch {
          toast.error("Не удалось отправить заказ. Проверьте подключение и попробуйте ещё раз.");
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="customerName">Ваше имя</Label>
        <Input id="customerName" name="customerName" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="phone">Телефон</Label>
        <Input id="phone" name="phone" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="deliveryAddress">Адрес доставки</Label>
        <Textarea id="deliveryAddress" name="deliveryAddress" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="deliveryAt">Дата и время доставки</Label>
        <Input id="deliveryAt" name="deliveryAt" type="datetime-local" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="note">Комментарий</Label>
        <Textarea id="note" name="note" />
      </div>
      {submittedOrderNumber ? (
        <div className="rounded-2xl border border-success/25 bg-success/10 p-4 text-sm text-foreground">
          Заказ №{submittedOrderNumber} успешно оформлен. Магазин получил заявку и свяжется с вами
          для подтверждения деталей доставки.
        </div>
      ) : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Оформляем заказ..." : "Оформить заказ"}
      </Button>
    </form>
  );
}
