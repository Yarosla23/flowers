"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/actions/shared";
import { hasFullAccessOverride } from "@/lib/access";
import { canUseFreePlan, getNextPeriodEnd } from "@/lib/billing";
import { getCurrentProfile, requireUser } from "@/lib/auth";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminKey } from "@/lib/supabase/env";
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
    isSuperAdmin: profile?.is_super_admin,
  });

  if (parsed.data.subscriptionPlan === "free" && !allowFreePlan) {
    return { error: "Бесплатный тариф доступен только в демо-режиме или для администраторов." };
  }

  const storedPlan =
    parsed.data.subscriptionPlan === "free" ? "starter" : parsed.data.subscriptionPlan;

  try {
    if (!hasSupabaseAdminKey()) {
      return {
        error:
          "Для завершения настройки магазина нужен серверный ключ Supabase. Добавьте SUPABASE_SECRET_KEY или SUPABASE_SERVICE_ROLE_KEY и перезапустите приложение.",
      };
    }

    const supabase = getSupabaseAdminClient();
    const { data: existing } = await supabase
      .from("shops")
      .select("id, created_by")
      .eq("slug", parsed.data.slug)
      .maybeSingle();

    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 14);
    const subscriptionStatus = parsed.data.subscriptionPlan === "free" ? "active" : "trialing";
    const currentPeriodEnd =
      parsed.data.subscriptionPlan === "free" ? getNextPeriodEnd(365) : trialEndsAt.toISOString();

    const ensureShopSetup = async (shopId: string) => {
      const { error: membershipError } = await supabase.from("shop_users").upsert(
        {
          shop_id: shopId,
          user_id: user.id,
          role: "owner",
        },
        {
          onConflict: "shop_id,user_id",
        },
      );

      if (membershipError) {
        return { error: membershipError.message };
      }

      const { error: settingsError } = await supabase.from("shop_settings").upsert(
        {
          shop_id: shopId,
          support_phone: sanitizePlainText(parsed.data.phone),
        },
        {
          onConflict: "shop_id",
        },
      );

      if (settingsError) {
        return { error: settingsError.message };
      }

      const { error: subscriptionError } = await supabase.from("subscriptions").upsert(
        {
          shop_id: shopId,
          plan: storedPlan,
          status: subscriptionStatus,
          current_period_start: new Date().toISOString(),
          current_period_end: currentPeriodEnd,
        },
        {
          onConflict: "shop_id",
        },
      );

      if (subscriptionError) {
        return { error: subscriptionError.message };
      }

      return null;
    };

    if (existing) {
      if (existing.created_by !== user.id) {
        return { error: "Такой адрес магазина уже занят." };
      }

      const repairError = await ensureShopSetup(existing.id);
      if (repairError) {
        return repairError;
      }
    } else {
      const { data: shop, error: shopError } = await supabase
        .from("shops")
        .insert({
          name: sanitizePlainText(parsed.data.name),
          slug: parsed.data.slug,
          logo_url: parsed.data.logoUrl || null,
          city: sanitizePlainText(parsed.data.city),
          phone: sanitizePlainText(parsed.data.phone),
          delivery_zones: parsed.data.deliveryZones,
          subscription_plan: storedPlan,
          created_by: user.id,
        })
        .select("*")
        .single();

      if (shopError || !shop) {
        return { error: shopError?.message ?? "Не удалось создать магазин." };
      }

      const repairError = await ensureShopSetup(shop.id);
      if (repairError) {
        return repairError;
      }
    }
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Не удалось завершить настройку магазина. Проверьте серверные ключи Supabase.",
    };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
