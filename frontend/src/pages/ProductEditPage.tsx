import { useParams } from "react-router-dom";

import { ProductForm } from "@/components/forms/product-form";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { useCategories } from "@/hooks/api/use-categories";
import { useProducts } from "@/hooks/api/use-products";
import { useRequireShop } from "@/hooks/use-current-shop";

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: categories, isLoading: categoriesLoading } = useCategories(shopId ?? "", !!shopId);
  const { data: products, isLoading: productsLoading } = useProducts(shopId ?? "", !!shopId);

  if (shopLoading || categoriesLoading || productsLoading || !categories || !products || !shopId) {
    return <AppLoadingScreen />;
  }

  const product = products.find((item) => item.id === id);

  if (!product) {
    return (
      <div className="panel-muted px-5 py-8 text-center">
        <p className="text-lg font-semibold">Карточка не найдена</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Возможно, товар уже был удалён.
        </p>
      </div>
    );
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
      <ProductForm shopId={shopId} categories={categories} product={product} />
    </div>
  );
}
