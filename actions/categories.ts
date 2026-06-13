"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/actions/shared";
import { requireShopMembership } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/sanitize";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validators/catalog";

async function generateCategorySlug(shopId: string, title: string) {
  const baseSlug = slugify(title) || `category-${Date.now()}`;
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const existing = await prisma.category.findFirst({
      where: { shopId, slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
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

  const slug = await generateCategorySlug(
    membership.shopId,
    sanitizePlainText(parsed.data.title),
  );

  try {
    await prisma.category.create({
      data: {
        shopId: membership.shopId,
        title: sanitizePlainText(parsed.data.title),
        slug,
        description: parsed.data.description ? sanitizePlainText(parsed.data.description) : null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Не удалось создать категорию." };
  }

  revalidatePath("/dashboard/categories");
  revalidatePath(`/shop/${membership.shop.slug}`);

  return { success: "Категория создана." };
}

export async function updateCategoryAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const membership = await requireShopMembership();
  const categoryId = formData.get("categoryId");

  if (typeof categoryId !== "string") {
    return { error: "Не удалось определить категорию для обновления." };
  }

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

  try {
    await prisma.category.updateMany({
      where: { id: categoryId, shopId: membership.shopId },
      data: {
        title: sanitizePlainText(parsed.data.title),
        description: parsed.data.description ? sanitizePlainText(parsed.data.description) : null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Не удалось обновить категорию." };
  }

  revalidatePath("/dashboard/categories");
  revalidatePath(`/shop/${membership.shop.slug}`);

  return { success: "Категория обновлена." };
}

export async function deleteCategoryAction(formData: FormData) {
  const membership = await requireShopMembership();
  const categoryId = formData.get("categoryId");

  if (typeof categoryId !== "string") return;

  await prisma.category.deleteMany({
    where: { id: categoryId, shopId: membership.shopId },
  });

  revalidatePath("/dashboard/categories");
  revalidatePath(`/shop/${membership.shop.slug}`);
}
