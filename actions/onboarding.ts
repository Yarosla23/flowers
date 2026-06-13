"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/actions/shared";
import { hasFullAccessOverride } from "@/lib/access";
import { canUseFreePlan, getNextPeriodEnd } from "@/lib/billing";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/sanitize";
import { onboardingSchema } from "@/lib/validators/shops";

export async function createShopAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);
  const deliveryZonesPayload = formData.get("deliveryZones");

  let deliveryZones: unknown = [];
  if (typeof deliveryZonesPayload === "string") {
    try {
      deliveryZones = JSON.parse(deliveryZonesPayload);
    } catch {
      return { error: "Зоны доставки заполнены некорректно." };
    }
  }

  const parsed = onboardingSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    logoUrl: formData.get("logoUrl"),
    city: formData.get("city"),
    phone: formData.get("phone"),
    deliveryZones,
    subscriptionPlan: formData.get("subscriptionPlan"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте данные при настройке магазина." };
  }

  const allowFreePlan = canUseFreePlan({
    hasFullAccess: hasFullAccessOverride(user.email),
    isSuperAdmin: profile?.isSuperAdmin,
  });

  if (parsed.data.subscriptionPlan === "free" && !allowFreePlan) {
    return { error: "Бесплатный тариф доступен только в демо-режиме или для администраторов." };
  }

  const storedPlan =
    parsed.data.subscriptionPlan === "free" ? "starter" : parsed.data.subscriptionPlan;
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);
  const subscriptionStatus = parsed.data.subscriptionPlan === "free" ? "active" : "trialing";
  const currentPeriodEnd =
    parsed.data.subscriptionPlan === "free" ? getNextPeriodEnd(365) : trialEndsAt.toISOString();

  try {
    const existing = await prisma.shop.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true, createdById: true },
    });

    const ensureShopSetup = async (shopId: string) => {
      await prisma.shopUser.upsert({
        where: { shopId_userId: { shopId, userId: user.id } },
        update: {},
        create: { shopId, userId: user.id, role: "owner" },
      });

      await prisma.shopSettings.upsert({
        where: { shopId },
        update: {},
        create: {
          shopId,
          supportPhone: sanitizePlainText(parsed.data.phone),
        },
      });

      await prisma.subscription.upsert({
        where: { shopId },
        update: {},
        create: {
          shopId,
          plan: storedPlan,
          status: subscriptionStatus,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(currentPeriodEnd),
        },
      });
    };

    if (existing) {
      if (existing.createdById !== user.id) {
        return { error: "Такой адрес магазина уже занят." };
      }
      await ensureShopSetup(existing.id);
    } else {
      const shop = await prisma.shop.create({
        data: {
          name: sanitizePlainText(parsed.data.name),
          slug: parsed.data.slug,
          logoUrl: parsed.data.logoUrl || null,
          city: sanitizePlainText(parsed.data.city),
          phone: sanitizePlainText(parsed.data.phone),
          deliveryZones: parsed.data.deliveryZones as object[],
          subscriptionPlan: storedPlan,
          createdById: user.id,
        },
        select: { id: true },
      });

      await ensureShopSetup(shop.id);
    }
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Не удалось завершить настройку магазина.",
    };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
