export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MarketingHeader } from "@/components/layout/marketing-header";
import { StorefrontShell } from "@/components/storefront/storefront-shell";
import { getPublicShopBySlug } from "@/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const storefront = await getPublicShopBySlug(slug);

  if (!storefront) {
    return {
      title: "Магазин не найден",
    };
  }

  return {
    title: storefront.shop.name,
    description:
      storefront.shop.shop_settings?.hero_subtitle ??
      `Смотрите букеты и оформляйте заказ в магазине ${storefront.shop.name}.`,
  };
}

export default async function ShopStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const storefront = await getPublicShopBySlug(slug);

  if (!storefront) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <main className="container py-10">
        <StorefrontShell
          shop={storefront.shop}
          categories={storefront.categories}
          products={storefront.products}
        />
      </main>
    </div>
  );
}
