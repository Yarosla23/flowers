import { z } from "zod";

export const categorySchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Название категории должно содержать минимум 2 символа.")
    .max(40, "Название категории не должно быть длиннее 40 символов."),
  description: z
    .string()
    .trim()
    .max(240, "Описание категории не должно быть длиннее 240 символов.")
    .optional()
    .or(z.literal("")),
  sortOrder: z.coerce
    .number()
    .int("Порядок сортировки должен быть целым числом.")
    .min(0, "Порядок сортировки не может быть отрицательным.")
    .max(999, "Порядок сортировки не должен быть больше 999."),
  isActive: z.boolean(),
});

export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Название товара должно содержать минимум 2 символа.")
    .max(120, "Название товара не должно быть длиннее 120 символов."),
  description: z
    .string()
    .trim()
    .min(10, "Описание товара должно содержать минимум 10 символов.")
    .max(4000, "Описание товара не должно быть длиннее 4000 символов."),
  shortDescription: z
    .string()
    .trim()
    .min(4, "Краткое описание должно содержать минимум 4 символа.")
    .max(180, "Краткое описание не должно быть длиннее 180 символов."),
  sizeLabel: z
    .string()
    .trim()
    .max(40, "Размер не должен быть длиннее 40 символов.")
    .optional()
    .or(z.literal("")),
  isFood: z.boolean(),
  weightGrams: z.coerce
    .number()
    .int("Граммовка должна быть целым числом.")
    .min(10, "Граммовка должна быть больше 10 г.")
    .max(20000, "Граммовка не должна превышать 20000 г.")
    .optional()
    .nullable(),
  price: z.coerce
    .number()
    .min(1, "Цена должна быть не меньше 1 ₽.")
    .max(100000, "Цена не должна превышать 100000 ₽."),
  oldPrice: z.coerce
    .number()
    .min(1, "Старая цена должна быть не меньше 1 ₽.")
    .max(100000, "Старая цена не должна превышать 100000 ₽.")
    .optional()
    .or(z.nan())
    .nullable(),
  imageUrl: z.string().trim().url("Введите корректную ссылку на изображение.").optional().or(z.literal("")),
  gallery: z.array(z.string().trim().url("Каждая ссылка в галерее должна быть корректным URL.")).default([]),
  stockStatus: z.enum(["in_stock", "low_stock", "out_of_stock"]),
  featured: z.boolean(),
  categoryId: z.string().uuid("Некорректный идентификатор категории.").optional().nullable(),
  isActive: z.boolean(),
}).superRefine((value, ctx) => {
  if (value.isFood && (value.weightGrams === null || value.weightGrams === undefined)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Для еды укажите граммовку.",
      path: ["weightGrams"],
    });
  }
});
