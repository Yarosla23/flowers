"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/actions/shared";
import { requireShopMembership } from "@/lib/auth";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validators/catalog";

function normalizeOptionalNumber(value: FormDataEntryValue | null) {
  if (value === null || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeGallery(rawValue: FormDataEntryValue | null) {
  if (typeof rawValue !== "string" || rawValue.trim().length === 0) {
    return [];
  }

  return rawValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

async function generateProductSlug(
  shopId: string,
  title: string,
  supabase: Awaited<ReturnType<typeof getSupabaseServerClient>>,
) {
  const baseSlug = slugify(title) || `bouquet-${Date.now()}`;
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const { data: existing } = await supabase
      .from("products")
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

export async function createProductAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const membership = await requireShopMembership();

  const parsed = productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    shortDescription: formData.get("shortDescription"),
    price: formData.get("price"),
    oldPrice: normalizeOptionalNumber(formData.get("oldPrice")),
    imageUrl: formData.get("imageUrl"),
    gallery: normalizeGallery(formData.get("gallery")),
    stockStatus: formData.get("stockStatus"),
    featured: formData.get("featured") === "on",
    categoryId: formData.get("categoryId") || null,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте данные товара." };
  }

  const supabase = await getSupabaseServerClient();
  const cleanTitle = sanitizePlainText(parsed.data.title);
  const slug = await generateProductSlug(membership.shop_id, cleanTitle, supabase);
  const { error } = await supabase.from("products").insert({
    shop_id: membership.shop_id,
    category_id: parsed.data.categoryId || null,
    title: cleanTitle,
    slug,
    description: sanitizePlainText(parsed.data.description),
    short_description: sanitizePlainText(parsed.data.shortDescription),
    price: parsed.data.price,
    old_price:
      parsed.data.oldPrice === null || Number.isNaN(parsed.data.oldPrice)
        ? null
        : parsed.data.oldPrice,
    image_url: parsed.data.imageUrl || null,
    gallery: parsed.data.gallery,
    stock_status: parsed.data.stockStatus,
    featured: parsed.data.featured,
    is_active: parsed.data.isActive,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/shop/${membership.shops.slug}`);

  return { success: "Товар создан." };
}

export async function updateProductAction(
  productId: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const membership = await requireShopMembership();

  const parsed = productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    shortDescription: formData.get("shortDescription"),
    price: formData.get("price"),
    oldPrice: normalizeOptionalNumber(formData.get("oldPrice")),
    imageUrl: formData.get("imageUrl"),
    gallery: normalizeGallery(formData.get("gallery")),
    stockStatus: formData.get("stockStatus"),
    featured: formData.get("featured") === "on",
    categoryId: formData.get("categoryId") || null,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте данные товара." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("products")
    .update({
      category_id: parsed.data.categoryId || null,
      title: sanitizePlainText(parsed.data.title),
      description: sanitizePlainText(parsed.data.description),
      short_description: sanitizePlainText(parsed.data.shortDescription),
      price: parsed.data.price,
      old_price:
        parsed.data.oldPrice === null || Number.isNaN(parsed.data.oldPrice)
          ? null
          : parsed.data.oldPrice,
      image_url: parsed.data.imageUrl || null,
      gallery: parsed.data.gallery,
      stock_status: parsed.data.stockStatus,
      featured: parsed.data.featured,
      is_active: parsed.data.isActive,
    })
    .eq("id", productId)
    .eq("shop_id", membership.shop_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/shop/${membership.shops.slug}`);

  return { success: "Товар обновлён." };
}

export async function deleteProductAction(formData: FormData) {
  const membership = await requireShopMembership();
  const productId = formData.get("productId");

  if (typeof productId !== "string") {
    return;
  }

  const supabase = await getSupabaseServerClient();
  await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("shop_id", membership.shop_id);

  revalidatePath("/dashboard/products");
  revalidatePath(`/shop/${membership.shops.slug}`);
}
