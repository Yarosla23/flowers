import { ProductForm } from "@/components/forms/product-form";
import { requireShopMembership } from "@/lib/auth";
import { getShopCategories } from "@/lib/queries";

export default async function NewProductPage() {
  const membership = await requireShopMembership();
  const categories = await getShopCategories(membership.shopId);

  return (
    <div className="grid gap-4">
      <div className="panel-muted px-5 py-5">
        <p className="eyebrow-label">
          Products / New
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Новая карточка</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Добавьте товар или услугу с выразительными медиа и понятными параметрами.
        </p>
      </div>
      <ProductForm shopId={membership.shopId} categories={categories} />
    </div>
  );
}
