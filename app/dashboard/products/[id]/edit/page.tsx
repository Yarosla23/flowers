import { notFound } from "next/navigation";

import { ProductForm } from "@/components/forms/product-form";
import { requireShopMembership } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getShopCategories } from "@/lib/queries";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const membership = await requireShopMembership();

  const [product, categories] = await Promise.all([
    prisma.product.findFirst({
      where: { id, shopId: membership.shopId },
    }),
    getShopCategories(membership.shopId),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="grid gap-4">
      <div className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Products / Edit</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Редактирование карточки</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Обновите контент, доступность и медиа, чтобы карточка оставалась актуальной.
        </p>
      </div>
      <ProductForm shopId={membership.shopId} categories={categories} product={product} />
    </div>
  );
}
