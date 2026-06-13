"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import { signIn, signOut } from "@/auth";
import type { ActionState } from "@/actions/shared";
import { getAuthErrorMessage } from "@/lib/auth-error-message";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import {
  forgotPasswordSchema,
  loginSchema,
  magicLinkSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validators/auth";

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте email и пароль." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;

    if (error instanceof AuthError) {
      return { error: getAuthErrorMessage(error.type) };
    }

    return { error: "Не удалось войти. Попробуйте позже." };
  }

  return {};
}

export async function sendMagicLinkAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = magicLinkSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Введите корректный email." };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (!user) {
    return {
      success:
        "Если этот email зарегистрирован, вы получите письмо для входа.",
    };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.deleteMany({ where: { email: parsed.data.email } });
  await prisma.passwordResetToken.create({
    data: { email: parsed.data.email, token, expires },
  });

  try {
    await sendPasswordResetEmail(parsed.data.email, token);
  } catch {
    return { error: "Не удалось отправить письмо. Проверьте настройки SMTP." };
  }

  return {
    success:
      "Ссылка для входа отправлена. Проверьте почту и откройте письмо в течение часа.",
  };
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте данные регистрации." };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return { error: "Пользователь с таким email уже существует." };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

  await prisma.user.create({
    data: {
      name: parsed.data.fullName,
      email: parsed.data.email,
      hashedPassword,
    },
  });

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard/onboarding",
    });
  } catch (error) {
    if (isRedirectError(error)) throw error;
    redirect("/login");
  }

  return {};
}

export async function forgotPasswordAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Введите корректный email." };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (!user) {
    return {
      success:
        "Если этот email зарегистрирован, вы получите письмо для восстановления.",
    };
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.deleteMany({ where: { email: parsed.data.email } });
  await prisma.passwordResetToken.create({
    data: { email: parsed.data.email, token, expires },
  });

  try {
    await sendPasswordResetEmail(parsed.data.email, token);
  } catch {
    return { error: "Не удалось отправить письмо. Проверьте настройки SMTP." };
  }

  return {
    success:
      "Письмо для восстановления отправлено. Проверьте почту и перейдите по ссылке из письма.",
  };
}

export async function resetPasswordAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте введённый пароль." };
  }

  const token = formData.get("token");
  if (typeof token !== "string" || !token) {
    return { error: "Недействительная ссылка для сброса пароля." };
  }

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!resetToken || resetToken.expires < new Date()) {
    return { error: "Ссылка для сброса пароля устарела или недействительна." };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

  await prisma.user.update({
    where: { email: resetToken.email },
    data: { hashedPassword },
  });

  await prisma.passwordResetToken.delete({ where: { token } });

  redirect("/login");
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
