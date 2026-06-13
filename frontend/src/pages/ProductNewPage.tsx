import { ProductForm } from "@/components/forms/product-form";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { useCategories } from "@/hooks/api/use-categories";
import { useRequireShop } from "@/hooks/use-current-shop";

export default function ProductNewPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: categories, isLoading: categoriesLoading } = useCategories(shopId ?? "", !!shopId);

  if (shopLoading || categoriesLoading || !categories || !shopId) {
    return <AppLoadingScreen />;
  }

  return (
    <div className="grid gap-4">
      <div className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Products / New</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Новая карточка</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Добавьте товар или услугу с выразительными медиа и понятными параметрами.
        </p>
      </div>
      <ProductForm shopId={shopId} categories={categories} />
    </div>
  );
}
