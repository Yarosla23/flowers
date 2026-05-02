"use client";

import { useActionState, useState } from "react";

import { createProductAction, updateProductAction } from "@/actions/products";
import { ActionMessage } from "@/components/forms/action-message";
import { ImageUploadField } from "@/components/forms/image-upload-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/domain";

const initialState = {};

type ProductFormProps = {
  shopId: string;
  categories: Category[];
  product?: Product | null;
};

type ProductFormValues = {
  title: string;
  shortDescription: string;
  description: string;
  price: string;
  oldPrice: string;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  categoryId: string;
  gallery: string;
  imageUrl: string;
  featured: boolean;
  isActive: boolean;
};

export function ProductForm({ shopId, categories, product }: ProductFormProps) {
  const action = product ? updateProductAction.bind(null, product.id) : createProductAction;
  const [state, formAction] = useActionState(action, initialState);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [values, setValues] = useState<ProductFormValues>(() => ({
    title: product?.title ?? "",
    shortDescription: product?.short_description ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    oldPrice: product?.old_price?.toString() ?? "",
    stockStatus: product?.stock_status ?? "in_stock",
    categoryId: product?.category_id ?? "",
    gallery: Array.isArray(product?.gallery) ? product.gallery.join(", ") : "",
    imageUrl: product?.image_url ?? "",
    featured: product?.featured ?? false,
    isActive: product?.is_active ?? true,
  }));

  function updateValue<Key extends keyof ProductFormValues>(
    key: Key,
    nextValue: ProductFormValues[Key],
  ) {
    setValues((current) => ({
      ...current,
      [key]: nextValue,
    }));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{product ? "Редактировать букет" : "Создать букет"}</CardTitle>
        <CardDescription>
          Управляйте ценой, отображением в витрине, остатками и карточкой товара.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="title">Название</Label>
            <Input
              id="title"
              name="title"
              value={values.title}
              onChange={(event) => updateValue("title", event.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="shortDescription">Краткое описание</Label>
            <Input
              id="shortDescription"
              name="shortDescription"
              value={values.shortDescription}
              onChange={(event) => updateValue("shortDescription", event.target.value)}
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              name="description"
              value={values.description}
              onChange={(event) => updateValue("description", event.target.value)}
              required
            />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="grid gap-2">
              <Label htmlFor="price">Цена</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={values.price}
                onChange={(event) => updateValue("price", event.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="oldPrice">Старая цена</Label>
              <Input
                id="oldPrice"
                name="oldPrice"
                type="number"
                min="0"
                step="0.01"
                value={values.oldPrice}
                onChange={(event) => updateValue("oldPrice", event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="stockStatus">Наличие</Label>
              <select
                id="stockStatus"
                name="stockStatus"
                value={values.stockStatus}
                onChange={(event) =>
                  updateValue(
                    "stockStatus",
                    event.target.value as ProductFormValues["stockStatus"],
                  )
                }
                className="h-11 rounded-2xl border border-border bg-white px-4 text-sm shadow-sm"
              >
                <option value="in_stock">В наличии</option>
                <option value="low_stock">Мало в наличии</option>
                <option value="out_of_stock">Нет в наличии</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="grid gap-2">
              <Label>Категория</Label>
              <input type="hidden" name="categoryId" value={values.categoryId} />
              <div className="grid gap-3">
                <button
                  type="button"
                  onClick={() => updateValue("categoryId", "")}
                  className={cn(
                    "flex items-center justify-between rounded-[1.25rem] border p-4 text-left transition",
                    values.categoryId === ""
                      ? "border-primary bg-primary/5"
                      : "border-border bg-white hover:border-primary/50",
                  )}
                >
                  <div>
                    <p className="font-medium">Без категории</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Товар будет показан в общем каталоге без отдельной подборки.
                    </p>
                  </div>
                  {values.categoryId === "" ? <Badge>Выбрано</Badge> : null}
                </button>

                <div className="grid gap-3 md:grid-cols-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => updateValue("categoryId", category.id)}
                      className={cn(
                        "rounded-[1.25rem] border p-4 text-left transition",
                        values.categoryId === category.id
                          ? "border-primary bg-primary/5"
                          : "border-border bg-white hover:border-primary/50",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">{category.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {category.description || "Категория для группировки букетов на витрине."}
                          </p>
                        </div>
                        {values.categoryId === category.id ? <Badge>Выбрано</Badge> : null}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gallery">Ссылки на галерею</Label>
              <Input
                id="gallery"
                name="gallery"
                value={values.gallery}
                onChange={(event) => updateValue("gallery", event.target.value)}
                placeholder="https://... , https://..."
              />
            </div>
          </div>

          <ImageUploadField
            shopId={shopId}
            folder="products"
            label="Главное изображение товара"
            inputName="imageUrl"
            defaultValue={product?.image_url}
            value={values.imageUrl}
            onValueChange={(nextValue) => updateValue("imageUrl", nextValue)}
            onUploadingChange={setIsImageUploading}
          />

          <div className="rounded-2xl bg-secondary/45 p-4 text-sm text-muted-foreground">
            Адрес товара создаётся автоматически по названию. Вручную заполнять его не нужно.
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="featured"
                checked={values.featured}
                onChange={(event) => updateValue("featured", event.target.checked)}
              />
              Рекомендуемый товар
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                name="isActive"
                checked={values.isActive}
                onChange={(event) => updateValue("isActive", event.target.checked)}
              />
              Показывать на витрине
            </label>
          </div>

          <ActionMessage state={state} />
          <SubmitButton
            pendingLabel={product ? "Сохранение..." : "Создание..."}
            disabled={isImageUploading}
          >
            {product ? "Сохранить букет" : "Создать букет"}
          </SubmitButton>
          {isImageUploading ? (
            <p className="text-sm text-muted-foreground">
              Сначала дождитесь завершения загрузки изображения, затем сохраняйте товар.
            </p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
