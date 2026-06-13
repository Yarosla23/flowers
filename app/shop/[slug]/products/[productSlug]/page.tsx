export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailShell } from "@/components/storefront/product-detail-shell";
import { getPublicShopProductBySlug } from "@/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}): Promise<Metadata> {
  const { slug, productSlug } = await params;
  const storefront = await getPublicShopProductBySlug(slug, productSlug);

  if (!storefront?.product) {
    return {
      title: "Товар не найден",
    };
  }

  return {
    title: `${storefront.product.title} — ${storefront.shop.name}`,
    description:
      storefront.product.shortDescription ||
      `Смотрите товар ${storefront.product.title} в магазине ${storefront.shop.name}.`,
  };
}

export default async function ShopProductPage({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}) {
  const { slug, productSlug } = await params;
  const storefront = await getPublicShopProductBySlug(slug, productSlug);

  if (!storefront?.product) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <main className="container py-8 sm:py-10">
        <ProductDetailShell
          shop={storefront.shop}
          product={storefront.product}
          relatedProducts={storefront.relatedProducts}
        />
      </main>
    </div>
  );
}
