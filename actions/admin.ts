"use server";

import { revalidatePath } from "next/cache";

import { requireSuperAdmin } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function toggleShopSuspensionAction(formData: FormData) {
  await requireSuperAdmin();

  const shopId = formData.get("shopId");
  const shouldActivate = formData.get("shouldActivate") === "true";

  if (typeof shopId !== "string") {
    return;
  }

  const supabase = await getSupabaseServerClient();
  await supabase
    .from("shops")
    .update({
      is_active: shouldActivate,
      suspended_at: shouldActivate ? null : new Date().toISOString(),
    })
    .eq("id", shopId);

  revalidatePath("/dashboard/admin");
}
