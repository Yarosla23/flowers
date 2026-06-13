import { z } from "zod";

const deliveryZoneSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Название зоны доставки должно содержать минимум 2 символа.")
    .max(120, "Название зоны доставки не должно быть длиннее 120 символов."),
  fee: z.coerce
    .number()
    .min(0, "Стоимость доставки не может быть отрицательной.")
    .max(500, "Стоимость доставки не должна превышать 500 ₽."),
  etaMinutes: z.coerce
    .number()
    .int("Время доставки должно быть целым числом.")
    .min(0, "Время доставки не может быть отрицательным.")
    .max(720, "Время доставки не должно превышать 720 минут."),
});

export const onboardingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Название магазина должно содержать минимум 2 символа.")
    .max(120, "Название магазина не должно быть длиннее 120 символов."),
  slug: z
    .string()
    .trim()
    .min(3, "Адрес магазина должен содержать минимум 3 символа.")
    .max(60, "Адрес магазина не должен быть длиннее 60 символов.")
    .regex(/^[a-z0-9-]+$/, "Используйте только строчные латинские буквы, цифры и дефисы"),
  logoUrl: z.string().trim().url("Введите корректную ссылку на логотип.").optional().or(z.literal("")),
  city: z
    .string()
    .trim()
    .min(2, "Название города должно содержать минимум 2 символа.")
    .max(120, "Название города не должно быть длиннее 120 символов."),
  phone: z
    .string()
    .trim()
    .min(8, "Укажите корректный телефон магазина.")
    .max(32, "Телефон магазина не должен быть длиннее 32 символов."),
  deliveryZones: z.array(deliveryZoneSchema).default([]),
  subscriptionPlan: z.enum(["free", "starter", "pro", "business"]),
});

export const settingsSchema = z.object({
  telegramChatId: z
    .string()
    .trim()
    .max(64, "ID чата Telegram не должен быть длиннее 64 символов.")
    .optional()
    .or(z.literal("")),
  supportPhone: z
    .string()
    .trim()
    .max(32, "Телефон для связи не должен быть длиннее 32 символов.")
    .optional()
    .or(z.literal("")),
  supportUrl: z.string().trim().url("Введите корректную ссылку для связи.").optional().or(z.literal("")),
  telegramHandle: z
    .string()
    .trim()
    .max(64, "Имя пользователя в Telegram не должно быть длиннее 64 символов.")
    .optional()
    .or(z.literal("")),
  deliveryFee: z.coerce
    .number()
    .min(0, "Стоимость доставки не может быть отрицательной.")
    .max(1000, "Стоимость доставки не должна превышать 1000 ₽."),
  currency: z
    .string()
    .trim()
    .length(3, "Укажите код валюты из 3 букв, например RUB.")
    .transform((value) => value.toUpperCase()),
  checkoutEnabled: z.boolean(),
  heroTitle: z
    .string()
    .trim()
    .max(140, "Заголовок витрины не должен быть длиннее 140 символов.")
    .optional()
    .or(z.literal("")),
  heroSubtitle: z
    .string()
    .trim()
    .max(220, "Подзаголовок витрины не должен быть длиннее 220 символов.")
    .optional()
    .or(z.literal("")),
});
