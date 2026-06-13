import { CategoriesTable } from "@/components/dashboard/categories-table";
import { CategoryForm } from "@/components/forms/category-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireShopMembership } from "@/lib/auth";
import { getShopCategories } from "@/lib/queries";

export default async function DashboardCategoriesPage() {
  const membership = await requireShopMembership();
  const categories = await getShopCategories(membership.shopId);
  const activeCategories = categories.filter((category) => category.isActive).length;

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
          <CategoryForm />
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

      <CategoriesTable categories={categories} />
    </div>
  );
}
