import { notFound } from "next/navigation";

import { ProductForm } from "@/components/forms/product-form";
import { requireShopMembership } from "@/lib/auth";
import { getShopCategories } from "@/lib/queries";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const membership = await requireShopMembership();
  const supabase = await getSupabaseServerClient();

  const [{ data: product }, categories] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .eq("shop_id", membership.shop_id)
      .maybeSingle(),
    getShopCategories(membership.shop_id),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductForm shopId={membership.shop_id} categories={categories} product={product} />;
}
