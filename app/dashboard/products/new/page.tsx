import { ProductForm } from "@/components/forms/product-form";
import { requireShopMembership } from "@/lib/auth";
import { getShopCategories } from "@/lib/queries";

export default async function NewProductPage() {
  const membership = await requireShopMembership();
  const categories = await getShopCategories(membership.shop_id);

  return <ProductForm shopId={membership.shop_id} categories={categories} />;
}
