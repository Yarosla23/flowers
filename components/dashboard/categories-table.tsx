"use client";

import { useState } from "react";

import { deleteCategoryAction } from "@/actions/categories";
import { CategoryForm } from "@/components/forms/category-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmActionButton } from "@/components/ui/confirm-action-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Category } from "@/types/domain";

type CategoriesTableProps = {
  categories: Category[];
};

function CategoryMobileCard({ category }: { category: Category }) {
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <>
      <article className="panel-muted grid gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-medium">{category.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">Порядок: {category.sortOrder}</p>
          </div>
          <Badge variant={category.isActive ? "default" : "outline"}>
            {category.isActive ? "Активна" : "Скрыта"}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground">{category.description || "Без описания"}</p>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
            Редактировать
          </Button>
          <form action={deleteCategoryAction} className="min-w-0">
            <input type="hidden" name="categoryId" value={category.id} />
            <ConfirmActionButton
              variant="ghost"
              size="sm"
              className="text-destructive"
              confirmMessage={`Удалить категорию «${category.title}»? Товары останутся, но связь с категорией будет снята.`}
              pendingLabel="Удаление..."
            >
              Удалить
            </ConfirmActionButton>
          </form>
        </div>
      </article>

      <CategoryForm
        category={category}
        hideTrigger
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </>
  );
}

function CategoryTableRow({ category }: { category: Category }) {
  const [isEditOpen, setIsEditOpen] = useState(false);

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
          <Badge variant={category.isActive ? "default" : "outline"}>
            {category.isActive ? "Активна" : "Скрыта"}
          </Badge>
        </TableCell>
        <TableCell>{category.sortOrder}</TableCell>
        <TableCell className="text-right">
          <form
            action={deleteCategoryAction}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <input type="hidden" name="categoryId" value={category.id} />
            <ConfirmActionButton
              variant="ghost"
              size="sm"
              confirmMessage={`Удалить категорию «${category.title}»? Товары останутся, но связь с категорией будет снята.`}
              pendingLabel="Удаление..."
            >
              Удалить
            </ConfirmActionButton>
          </form>
        </TableCell>
      </TableRow>

      <CategoryForm
        category={category}
        hideTrigger
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </>
  );
}

export function CategoriesTable({ categories }: CategoriesTableProps) {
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
                <CategoryMobileCard key={category.id} category={category} />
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
                    <CategoryTableRow key={category.id} category={category} />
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
