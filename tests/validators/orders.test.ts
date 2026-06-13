import { describe, expect, it } from "vitest";

import { checkoutSchema } from "@/lib/validators/orders";

const validPayload = {
  shopSlug: "rose-store",
  customerName: "Анна Иванова",
  phone: "+79991234567",
  deliveryAddress: "Москва, Тверская улица, дом 1",
  note: "Позвоните за 10 минут до доставки",
  deliveryAt: "2026-06-10T12:30:00.000Z",
  items: [
    {
      productId: "6f6ef8c7-60b6-4752-bfc4-f8cf4aaedb0b",
      quantity: "2",
    },
  ],
};

describe("checkoutSchema", () => {
  it("accepts valid checkout payload and coerces quantity", () => {
    const result = checkoutSchema.safeParse(validPayload);

    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.data.items[0]?.quantity).toBe(2);
  });

  it("rejects invalid delivery date", () => {
    const result = checkoutSchema.safeParse({
      ...validPayload,
      deliveryAt: "not-a-date",
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.issues[0]?.message).toBe("Укажите корректную дату и время доставки.");
  });

  it("rejects empty cart", () => {
    const result = checkoutSchema.safeParse({
      ...validPayload,
      items: [],
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.issues[0]?.message).toBe("Добавьте хотя бы один товар в корзину.");
  });
});
