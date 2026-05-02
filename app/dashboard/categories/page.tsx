import { deleteCategoryAction } from "@/actions/categories";
import { CategoryForm } from "@/components/forms/category-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireShopMembership } from "@/lib/auth";
import { getShopCategories } from "@/lib/queries";

export default async function DashboardCategoriesPage() {
  const membership = await requireShopMembership();
  const categories = await getShopCategories(membership.shop_id);
  const activeCategories = categories.filter((category) => category.is_active).length;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-2">
            <CardTitle>Категории</CardTitle>
            <p className="text-sm text-muted-foreground">
              Группируйте букеты по поводам, стилям и коллекциям. Адрес категории создаётся автоматически.
            </p>
          </div>
          <CategoryForm />
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.25rem] bg-secondary/40 p-4">
            <p className="text-sm text-muted-foreground">Всего категорий</p>
            <p className="mt-2 font-display text-3xl font-semibold">{categories.length}</p>
          </div>
          <div className="rounded-[1.25rem] bg-secondary/40 p-4">
            <p className="text-sm text-muted-foreground">Активных на витрине</p>
            <p className="mt-2 font-display text-3xl font-semibold">{activeCategories}</p>
          </div>
          <div className="rounded-[1.25rem] bg-secondary/40 p-4">
            <p className="text-sm text-muted-foreground">Скрытых</p>
            <p className="mt-2 font-display text-3xl font-semibold">{categories.length - activeCategories}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Список категорий</CardTitle>
        </CardHeader>
        <CardContent>
          {categories.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Описание</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead>Порядок</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {category.description || "Без описания"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={category.is_active ? "default" : "outline"}>
                        {category.is_active ? "Активна" : "Скрыта"}
                      </Badge>
                    </TableCell>
                    <TableCell>{category.sort_order}</TableCell>
                    <TableCell className="text-right">
                      <form action={deleteCategoryAction}>
                        <input type="hidden" name="categoryId" value={category.id} />
                        <Button variant="ghost" size="sm">Удалить</Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-border p-8 text-center">
              <p className="font-medium">Категорий пока нет</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Создайте первую категорию, чтобы аккуратно разложить букеты по подборкам.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
