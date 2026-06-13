import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Введите email.")
    .email("Введите корректный email."),
  password: z
    .string()
    .min(8, "Пароль должен содержать минимум 8 символов.")
    .max(72, "Пароль не должен быть длиннее 72 символов."),
});

export const magicLinkSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Введите email.")
    .email("Введите корректный email."),
});

export const forgotPasswordSchema = magicLinkSchema;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Имя должно содержать минимум 2 символа.")
      .max(120, "Имя не должно быть длиннее 120 символов."),
    email: z
      .string()
      .trim()
      .min(1, "Введите email.")
      .email("Введите корректный email."),
    password: z
      .string()
      .min(8, "Пароль должен содержать минимум 8 символов.")
      .max(72, "Пароль не должен быть длиннее 72 символов."),
    confirmPassword: z
      .string()
      .min(8, "Подтверждение пароля должно содержать минимум 8 символов.")
      .max(72, "Подтверждение пароля не должно быть длиннее 72 символов."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Пароль должен содержать минимум 8 символов.")
      .max(72, "Пароль не должен быть длиннее 72 символов."),
    confirmPassword: z
      .string()
      .min(8, "Подтверждение пароля должно содержать минимум 8 символов.")
      .max(72, "Подтверждение пароля не должно быть длиннее 72 символов."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });
