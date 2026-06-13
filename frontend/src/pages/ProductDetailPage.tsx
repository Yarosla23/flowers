import { useParams } from "react-router-dom";

import { ProductDetailShell } from "@/components/storefront/product-detail-shell";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import NotFoundPage from "@/pages/NotFoundPage";
import { useShopProduct, useShopStorefront } from "@/hooks/api/use-storefront";

export default function ProductDetailPage() {
  const { slug, productSlug } = useParams<{ slug: string; productSlug: string }>();
  const { data: storefront, isLoading: storefrontLoading } = useShopStorefront(slug ?? "", !!slug);
  const { data: product, isLoading: productLoading, isError } = useShopProduct(
    slug ?? "",
    productSlug ?? "",
    !!slug && !!productSlug,
  );

  if (storefrontLoading || productLoading) {
    return <AppLoadingScreen />;
  }

  if (isError || !product || !storefront) {
    return <NotFoundPage />;
  }

  const listedProduct = storefront.products.find((item) => item.slug === productSlug);
  const category = listedProduct
    ? storefront.categories.find((item) => item.id === listedProduct.category_id)
    : undefined;
  const relatedProducts = storefront.products
    .filter((item) => item.slug !== productSlug && item.category_id === listedProduct?.category_id)
    .slice(0, 4);

  return (
    <div className="min-h-screen">
      <main className="container py-8 sm:py-10">
        <ProductDetailShell
          shop={storefront.shop}
          product={product}
          categoryTitle={category?.title}
          relatedProducts={relatedProducts}
        />
      </main>
    </div>
  );
}
