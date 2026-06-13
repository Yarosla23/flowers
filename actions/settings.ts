"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/actions/shared";
import { requireShopMembership } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/sanitize";
import { settingsSchema } from "@/lib/validators/shops";

export async function updateShopSettingsAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const membership = await requireShopMembership();

  const parsed = settingsSchema.safeParse({
    telegramChatId: formData.get("telegramChatId"),
    supportPhone: formData.get("supportPhone"),
    supportUrl: formData.get("supportUrl"),
    telegramHandle: formData.get("telegramHandle"),
    deliveryFee: formData.get("deliveryFee"),
    currency: formData.get("currency"),
    checkoutEnabled: formData.get("checkoutEnabled") === "on",
    heroTitle: formData.get("heroTitle"),
    heroSubtitle: formData.get("heroSubtitle"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте настройки магазина." };
  }

  try {
    await prisma.shopSettings.upsert({
      where: { shopId: membership.shopId },
      update: {
        telegramChatId: parsed.data.telegramChatId
          ? sanitizePlainText(parsed.data.telegramChatId)
          : null,
        supportPhone: parsed.data.supportPhone
          ? sanitizePlainText(parsed.data.supportPhone)
          : null,
        supportUrl: parsed.data.supportUrl || null,
        telegramHandle: parsed.data.telegramHandle
          ? sanitizePlainText(parsed.data.telegramHandle)
          : null,
        deliveryFee: parsed.data.deliveryFee,
        currency: parsed.data.currency,
        checkoutEnabled: parsed.data.checkoutEnabled,
        heroTitle: parsed.data.heroTitle ? sanitizePlainText(parsed.data.heroTitle) : null,
        heroSubtitle: parsed.data.heroSubtitle
          ? sanitizePlainText(parsed.data.heroSubtitle)
          : null,
      },
      create: {
        shopId: membership.shopId,
        telegramChatId: parsed.data.telegramChatId
          ? sanitizePlainText(parsed.data.telegramChatId)
          : null,
        supportPhone: parsed.data.supportPhone
          ? sanitizePlainText(parsed.data.supportPhone)
          : null,
        supportUrl: parsed.data.supportUrl || null,
        telegramHandle: parsed.data.telegramHandle
          ? sanitizePlainText(parsed.data.telegramHandle)
          : null,
        deliveryFee: parsed.data.deliveryFee,
        currency: parsed.data.currency,
        checkoutEnabled: parsed.data.checkoutEnabled,
        heroTitle: parsed.data.heroTitle ? sanitizePlainText(parsed.data.heroTitle) : null,
        heroSubtitle: parsed.data.heroSubtitle
          ? sanitizePlainText(parsed.data.heroSubtitle)
          : null,
      },
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Не удалось сохранить настройки." };
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  revalidatePath(`/shop/${membership.shop.slug}`);

  return { success: "Настройки сохранены." };
}
