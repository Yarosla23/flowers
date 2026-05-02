"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/actions/shared";
import { requireShopMembership } from "@/lib/auth";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validators/catalog";

async function generateCategorySlug(
  shopId: string,
  title: string,
  supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>,
) {
  const baseSlug = slugify(title) || `category-${Date.now()}`;
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const { data: existing } = await supabase
      .from("categories")
      .select("id")
      .eq("shop_id", shopId)
      .eq("slug", candidate)
      .maybeSingle();

    if (!existing) {
      return candidate;
    }

    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

export async function createCategoryAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const membership = await requireShopMembership();

  const parsed = categorySchema.safeParse({
    title: formData.get("title"),
    description:
      typeof formData.get("description") === "string" ? formData.get("description") : "",
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте данные категории." };
  }

  const supabase = await getSupabaseServerClient();
  const slug = await generateCategorySlug(
    membership.shop_id,
    sanitizePlainText(parsed.data.title),
    supabase,
  );
  const { error } = await supabase.from("categories").insert({
    shop_id: membership.shop_id,
    title: sanitizePlainText(parsed.data.title),
    slug,
    description: parsed.data.description
      ? sanitizePlainText(parsed.data.description)
      : null,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/categories");
  revalidatePath(`/shop/${membership.shops.slug}`);

  return { success: "Категория создана." };
}

export async function deleteCategoryAction(formData: FormData) {
  const membership = await requireShopMembership();
  const categoryId = formData.get("categoryId");

  if (typeof categoryId !== "string") {
    return;
  }

  const supabase = await getSupabaseServerClient();
  await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId)
    .eq("shop_id", membership.shop_id);

  revalidatePath("/dashboard/categories");
  revalidatePath(`/shop/${membership.shops.slug}`);
}
