import { useParams } from "react-router-dom";

import { StorefrontShell } from "@/components/storefront/storefront-shell";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import NotFoundPage from "@/pages/NotFoundPage";
import { useShopStorefront } from "@/hooks/api/use-storefront";

export default function StorefrontPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading, isError } = useShopStorefront(slug ?? "", !!slug);

  if (isLoading) {
    return <AppLoadingScreen />;
  }

  if (isError || !data) {
    return <NotFoundPage />;
  }

  return (
    <div className="min-h-screen">
      <main className="container py-8 sm:py-10">
        <StorefrontShell shop={data.shop} categories={data.categories} products={data.products} />
      </main>
    </div>
  );
}
