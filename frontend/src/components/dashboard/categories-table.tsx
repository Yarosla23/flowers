import { useState } from "react";

import { CategoryForm } from "@/components/forms/category-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionButton } from "@/components/ui/confirm-action-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDeleteCategory } from "@/hooks/api/use-categories";
import type { Category } from "@/types/domain";

type CategoriesTableProps = {
  shopId: string;
  categories: Category[];
};

function CategoryMobileCard({ shopId, category }: { shopId: string; category: Category }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const deleteMutation = useDeleteCategory(shopId);

  return (
    <>
      <article className="panel-muted grid gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium">{category.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">Порядок: {category.sort_order}</p>
          </div>
          <Badge variant={category.is_active ? "default" : "outline"}>
            {category.is_active ? "Активна" : "Скрыта"}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground">{category.description || "Без описания"}</p>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
            Редактировать
          </Button>
          <ConfirmActionButton
            variant="ghost"
            size="sm"
            className="text-destructive"
            confirmMessage={`Удалить категорию «${category.title}»? Товары останутся, но связь с категорией будет снята.`}
            pendingLabel="Удаление..."
            pending={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(category.id)}
          >
            Удалить
          </ConfirmActionButton>
        </div>
      </article>

      <CategoryForm
        shopId={shopId}
        category={category}
        hideTrigger
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </>
  );
}

function CategoryTableRow({ shopId, category }: { shopId: string; category: Category }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const deleteMutation = useDeleteCategory(shopId);

  return (
    <>
      <TableRow
        className="hidden cursor-pointer transition hover:bg-secondary/20 md:table-row"
        tabIndex={0}
        onClick={() => setIsEditOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsEditOpen(true);
          }
        }}
        aria-label={`Редактировать категорию ${category.title}`}
      >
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
          <div
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <ConfirmActionButton
              variant="ghost"
              size="sm"
              confirmMessage={`Удалить категорию «${category.title}»? Товары останутся, но связь с категорией будет снята.`}
              pendingLabel="Удаление..."
              pending={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(category.id)}
            >
              Удалить
            </ConfirmActionButton>
          </div>
        </TableCell>
      </TableRow>

      <CategoryForm
        shopId={shopId}
        category={category}
        hideTrigger
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </>
  );
}

export function CategoriesTable({ shopId, categories }: CategoriesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Список категорий</CardTitle>
      </CardHeader>
      <CardContent>
        {categories.length > 0 ? (
          <>
            <div className="grid gap-3 md:hidden">
              {categories.map((category) => (
                <CategoryMobileCard key={category.id} shopId={shopId} category={category} />
              ))}
            </div>

            <div className="hidden md:block">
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
                    <CategoryTableRow key={category.id} shopId={shopId} category={category} />
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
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
  );
}
