import { z } from "zod";

export const cartItemSchema = z.object({
  productId: z.string().uuid("Некорректный идентификатор товара."),
  quantity: z.coerce
    .number()
    .int("Количество должно быть целым числом.")
    .min(1, "Количество должно быть не меньше 1.")
    .max(99, "Количество не должно превышать 99."),
});

export const checkoutSchema = z.object({
  shopSlug: z
    .string()
    .trim()
    .min(3, "Некорректный адрес магазина.")
    .max(60, "Некорректный адрес магазина."),
  customerName: z
    .string()
    .trim()
    .min(2, "Укажите имя получателя.")
    .max(120, "Имя получателя не должно быть длиннее 120 символов."),
  phone: z
    .string()
    .trim()
    .min(8, "Укажите корректный телефон.")
    .max(32, "Телефон не должен быть длиннее 32 символов."),
  deliveryAddress: z
    .string()
    .trim()
    .min(8, "Укажите полный адрес доставки.")
    .max(250, "Адрес доставки не должен быть длиннее 250 символов."),
  note: z
    .string()
    .trim()
    .max(500, "Комментарий не должен быть длиннее 500 символов.")
    .optional()
    .or(z.literal("")),
  deliveryAt: z
    .string()
    .trim()
    .max(40, "Дата доставки указана некорректно.")
    .optional()
    .or(z.literal(""))
    .refine((value) => !value || Number.isFinite(new Date(value).getTime()), {
      message: "Укажите корректную дату и время доставки.",
    }),
  items: z.array(cartItemSchema).min(1, "Добавьте хотя бы один товар в корзину."),
});

export type CartItemPayload = z.infer<typeof cartItemSchema>;
export type CheckoutPayload = z.infer<typeof checkoutSchema>;
