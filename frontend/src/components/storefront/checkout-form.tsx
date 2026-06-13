import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCheckout } from "@/hooks/api/use-storefront";
import { getErrorMessage } from "@/lib/errors";
import { checkoutSchema } from "@/lib/validators/orders";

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
  const checkoutMutation = useCheckout();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const now = new Date();
  now.setMinutes(now.getMinutes() + 30);
  const minimumDeliveryAt = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);

  function clearFieldError(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) {
        return current;
      }

      const next = { ...current };
      delete next[key];
      return next;
    });
  }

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
        const rawDeliveryAt = String(formData.get("deliveryAt") ?? "").trim();
        let normalizedDeliveryAt = "";

        if (rawDeliveryAt) {
          const deliveryDate = new Date(rawDeliveryAt);
          if (!Number.isFinite(deliveryDate.getTime()) || deliveryDate.getTime() < Date.now()) {
            setFieldErrors({ deliveryAt: "Выберите дату и время доставки в будущем." });
            toast.error("Выберите дату и время доставки в будущем.");
            form.querySelector<HTMLInputElement>(`[name="deliveryAt"]`)?.focus();
            return;
          }
          normalizedDeliveryAt = deliveryDate.toISOString();
        }

        const payload = {
          shopSlug,
          customerName: String(formData.get("customerName") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          deliveryAddress: String(formData.get("deliveryAddress") ?? ""),
          note: String(formData.get("note") ?? ""),
          deliveryAt: normalizedDeliveryAt,
          items,
        };

        const validated = checkoutSchema.safeParse(payload);
        if (!validated.success) {
          const nextErrors: Record<string, string> = {};
          for (const issue of validated.error.issues) {
            const key = typeof issue.path[0] === "string" ? issue.path[0] : "form";
            if (!nextErrors[key]) {
              nextErrors[key] = issue.message;
            }
          }
          setFieldErrors(nextErrors);
          toast.error(validated.error.issues[0]?.message ?? "Проверьте корректность данных.");
          const firstField = Object.keys(nextErrors).find((key) => key !== "items");
          if (firstField) {
            form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${firstField}"]`)?.focus();
          }
          return;
        }

        setFieldErrors({});
        setSubmittedOrderNumber(null);
        setIsSubmitting(true);

        try {
          const result = await checkoutMutation.mutateAsync({
            shop_slug: payload.shopSlug,
            customer_name: payload.customerName,
            phone: payload.phone,
            delivery_address: payload.deliveryAddress,
            note: payload.note,
            delivery_at: payload.deliveryAt,
            items: payload.items.map((item) => ({
              product_id: item.productId,
              quantity: item.quantity,
            })),
          });

          setSubmittedOrderNumber(result.order_number);
          toast.success(
            `Заказ №${result.order_number} оформлен. Магазин свяжется с вами для подтверждения.`,
          );
          form.reset();
          onSuccess();
        } catch (error) {
          toast.error(getErrorMessage(error, "Не удалось оформить заказ."));
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="customerName">Ваше имя</Label>
        <Input
          id="customerName"
          name="customerName"
          autoComplete="name"
          minLength={2}
          maxLength={120}
          required
          aria-invalid={Boolean(fieldErrors.customerName)}
          onChange={() => clearFieldError("customerName")}
        />
        {fieldErrors.customerName ? (
          <p className="text-sm text-destructive">{fieldErrors.customerName}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="phone">Телефон</Label>
        <Input
          id="phone"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          minLength={8}
          maxLength={32}
          required
          aria-invalid={Boolean(fieldErrors.phone)}
          onChange={() => clearFieldError("phone")}
        />
        {fieldErrors.phone ? <p className="text-sm text-destructive">{fieldErrors.phone}</p> : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="deliveryAddress">Адрес доставки</Label>
        <Textarea
          id="deliveryAddress"
          name="deliveryAddress"
          autoComplete="street-address"
          minLength={8}
          maxLength={250}
          required
          aria-invalid={Boolean(fieldErrors.deliveryAddress)}
          onChange={() => clearFieldError("deliveryAddress")}
        />
        {fieldErrors.deliveryAddress ? (
          <p className="text-sm text-destructive">{fieldErrors.deliveryAddress}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="deliveryAt">Дата и время доставки</Label>
        <Input
          id="deliveryAt"
          name="deliveryAt"
          type="datetime-local"
          min={minimumDeliveryAt}
          step={300}
          aria-invalid={Boolean(fieldErrors.deliveryAt)}
          onChange={() => clearFieldError("deliveryAt")}
        />
        <p className="text-xs text-muted-foreground">Необязательно. Если заполнено, время должно быть в будущем.</p>
        {fieldErrors.deliveryAt ? (
          <p className="text-sm text-destructive">{fieldErrors.deliveryAt}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="note">Комментарий</Label>
        <Textarea
          id="note"
          name="note"
          maxLength={500}
          aria-invalid={Boolean(fieldErrors.note)}
          onChange={() => clearFieldError("note")}
        />
        {fieldErrors.note ? <p className="text-sm text-destructive">{fieldErrors.note}</p> : null}
      </div>
      {fieldErrors.items ? <p className="text-sm text-destructive">{fieldErrors.items}</p> : null}
      {submittedOrderNumber ? (
        <div className="rounded-2xl border border-success/25 bg-success/10 p-4 text-sm text-foreground">
          Заказ №{submittedOrderNumber} успешно оформлен. Магазин получил заявку и свяжется с вами
          для подтверждения деталей доставки.
        </div>
      ) : null}
      <Button type="submit" disabled={isSubmitting || items.length === 0}>
        {isSubmitting ? "Оформляем заказ..." : "Оформить заказ"}
      </Button>
    </form>
  );
}
