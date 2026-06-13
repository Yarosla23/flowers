import { CategoriesTable } from "@/components/dashboard/categories-table";
import { CategoryForm } from "@/components/forms/category-form";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCategories } from "@/hooks/api/use-categories";
import { useRequireShop } from "@/hooks/use-current-shop";

export default function CategoriesPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: categories, isLoading: categoriesLoading } = useCategories(shopId ?? "", !!shopId);

  if (shopLoading || categoriesLoading || !categories || !shopId) {
    return <AppLoadingScreen />;
  }

  const activeCategories = categories.filter((category) => category.is_active).length;

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Структура каталога</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Категории</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Разделите ассортимент по понятным подборкам, чтобы пользователю было проще выбрать.
        </p>
      </section>

      <Card>
        <CardHeader className="flex flex-col items-start justify-between gap-4 sm:flex-row">
          <div className="space-y-2">
            <CardTitle>Категории</CardTitle>
            <p className="text-sm text-muted-foreground">
              На этой странице вы можете группировать различные товары
            </p>
          </div>
          <CategoryForm shopId={shopId} />
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Всего категорий</p>
            <p className="mt-2 font-display text-3xl font-semibold">{categories.length}</p>
          </div>
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Активных на витрине</p>
            <p className="mt-2 font-display text-3xl font-semibold">{activeCategories}</p>
          </div>
          <div className="panel-muted p-4">
            <p className="text-sm text-muted-foreground">Скрытых</p>
            <p className="mt-2 font-display text-3xl font-semibold">{categories.length - activeCategories}</p>
          </div>
        </CardContent>
      </Card>

      <CategoriesTable shopId={shopId} categories={categories} />
    </div>
  );
}
