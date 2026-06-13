"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/actions/shared";
import { requireShopMembership } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/sanitize";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validators/catalog";

function normalizeOptionalNumber(value: FormDataEntryValue | null) {
  if (value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeGallery(rawValue: FormDataEntryValue | null): string[] {
  if (typeof rawValue !== "string" || rawValue.trim().length === 0) return [];

  if (rawValue.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(rawValue) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // fallback below
    }
  }

  return rawValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

async function generateProductSlug(shopId: string, title: string) {
  const baseSlug = slugify(title) || `bouquet-${Date.now()}`;
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const existing = await prisma.product.findFirst({
      where: { shopId, slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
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
    sizeLabel: formData.get("sizeLabel"),
    isFood: formData.get("isFood") === "on",
    weightGrams: normalizeOptionalNumber(formData.get("weightGrams")),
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

  const cleanTitle = sanitizePlainText(parsed.data.title);
  const slug = await generateProductSlug(membership.shopId, cleanTitle);

  try {
    await prisma.product.create({
      data: {
        shopId: membership.shopId,
        categoryId: parsed.data.categoryId || null,
        title: cleanTitle,
        slug,
        description: sanitizePlainText(parsed.data.description),
        shortDescription: sanitizePlainText(parsed.data.shortDescription),
        sizeLabel: parsed.data.sizeLabel ? sanitizePlainText(parsed.data.sizeLabel) : null,
        isFood: parsed.data.isFood,
        weightGrams: parsed.data.isFood ? (parsed.data.weightGrams ?? null) : null,
        price: parsed.data.price,
        oldPrice:
          parsed.data.oldPrice === null || Number.isNaN(parsed.data.oldPrice)
            ? null
            : parsed.data.oldPrice,
        imageUrl: parsed.data.imageUrl || null,
        gallery: parsed.data.gallery,
        stockStatus: parsed.data.stockStatus,
        featured: parsed.data.featured,
        isActive: parsed.data.isActive,
      },
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Не удалось создать товар." };
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/shop/${membership.shop.slug}`);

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
    sizeLabel: formData.get("sizeLabel"),
    isFood: formData.get("isFood") === "on",
    weightGrams: normalizeOptionalNumber(formData.get("weightGrams")),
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

  try {
    await prisma.product.updateMany({
      where: { id: productId, shopId: membership.shopId },
      data: {
        categoryId: parsed.data.categoryId || null,
        title: sanitizePlainText(parsed.data.title),
        description: sanitizePlainText(parsed.data.description),
        shortDescription: sanitizePlainText(parsed.data.shortDescription),
        sizeLabel: parsed.data.sizeLabel ? sanitizePlainText(parsed.data.sizeLabel) : null,
        isFood: parsed.data.isFood,
        weightGrams: parsed.data.isFood ? (parsed.data.weightGrams ?? null) : null,
        price: parsed.data.price,
        oldPrice:
          parsed.data.oldPrice === null || Number.isNaN(parsed.data.oldPrice)
            ? null
            : parsed.data.oldPrice,
        imageUrl: parsed.data.imageUrl || null,
        gallery: parsed.data.gallery,
        stockStatus: parsed.data.stockStatus,
        featured: parsed.data.featured,
        isActive: parsed.data.isActive,
      },
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Не удалось обновить товар." };
  }

  revalidatePath("/dashboard/products");
  revalidatePath(`/shop/${membership.shop.slug}`);

  return { success: "Товар обновлён." };
}

export async function deleteProductAction(formData: FormData) {
  const membership = await requireShopMembership();
  const productId = formData.get("productId");

  if (typeof productId !== "string") return;

  await prisma.product.deleteMany({
    where: { id: productId, shopId: membership.shopId },
  });

  revalidatePath("/dashboard/products");
  revalidatePath(`/shop/${membership.shop.slug}`);
}
