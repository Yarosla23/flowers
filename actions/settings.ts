"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/actions/shared";
import { requireShopMembership } from "@/lib/auth";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseServerClient } from "@/lib/supabase/server";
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

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("shop_settings")
    .update({
      telegram_chat_id: parsed.data.telegramChatId
        ? sanitizePlainText(parsed.data.telegramChatId)
        : null,
      support_phone: parsed.data.supportPhone
        ? sanitizePlainText(parsed.data.supportPhone)
        : null,
      support_url: parsed.data.supportUrl || null,
      telegram_handle: parsed.data.telegramHandle
        ? sanitizePlainText(parsed.data.telegramHandle)
        : null,
      delivery_fee: parsed.data.deliveryFee,
      currency: parsed.data.currency,
      checkout_enabled: parsed.data.checkoutEnabled,
      hero_title: parsed.data.heroTitle ? sanitizePlainText(parsed.data.heroTitle) : null,
      hero_subtitle: parsed.data.heroSubtitle
        ? sanitizePlainText(parsed.data.heroSubtitle)
        : null,
    })
    .eq("shop_id", membership.shop_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  revalidatePath(`/shop/${membership.shops.slug}`);

  return { success: "Настройки сохранены." };
}
