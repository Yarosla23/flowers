import { useMemo, useState, type FormEvent } from "react";
import type { ComponentType } from "react";
import { BriefcaseBusiness, CakeSlice, Check, Flower2, Sparkles } from "lucide-react";

import { ActionMessage } from "@/components/forms/action-message";
import { ProductMediaUploader } from "@/components/forms/product-media-uploader";
import { SubmitButton } from "@/components/forms/submit-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProduct, useUpdateProduct } from "@/hooks/api/use-products";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { productSchema } from "@/lib/validators/catalog";
import type { Category, Product } from "@/types/domain";

type ProductFormProps = {
  shopId: string;
  categories: Category[];
  product?: Product | null;
};

type OfferType = "flowers" | "sweets" | "services";

type ProductFormValues = {
  offerType: OfferType;
  title: string;
  shortDescription: string;
  description: string;
  sizeLabel: string;
  isFood: boolean;
  weightGrams: string;
  price: string;
  oldPrice: string;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  categoryId: string;
  mediaUrls: string[];
  imageUrl: string;
  featured: boolean;
  isActive: boolean;
};

const offerTypeMeta: Record<
  OfferType,
  {
    label: string;
    icon: ComponentType<{ className?: string }>;
    hint: string;
    shortPlaceholder: string;
    descPlaceholder: string;
    sizeLabelText: string;
    sizePlaceholder: string;
  }
> = {
  flowers: {
    label: "Цветы",
    icon: Flower2,
    hint: "Букеты, композиции, растения и подарочные наборы",
    shortPlaceholder: "Например: Нежный букет из пионов и ранункулюсов",
    descPlaceholder:
      "Опишите состав, настроение, стиль оформления, сроки доставки и важные детали.",
    sizeLabelText: "Размер / формат",
    sizePlaceholder: "Например: M, 35x45 см, 19 стеблей",
  },
  sweets: {
    label: "Сладости",
    icon: CakeSlice,
    hint: "Торты, десерты, подарочные боксы и кондитерские наборы",
    shortPlaceholder: "Например: Торт Красный бархат с малиной",
    descPlaceholder:
      "Укажите состав, вкусы, аллергены, порционность, срок хранения и условия доставки.",
    sizeLabelText: "Вес / порции",
    sizePlaceholder: "Например: 1.2 кг, 8 порций",
  },
  services: {
    label: "Услуги",
    icon: BriefcaseBusiness,
    hint: "Маникюр, парикмахер, танцы, сантехник и любые сервисы",
    shortPlaceholder: "Например: Маникюр + укрепление за 90 минут",
    descPlaceholder:
      "Опишите что входит в услугу, длительность, условия записи, выезд и ограничения.",
    sizeLabelText: "Длительность / формат",
    sizePlaceholder: "Например: 60 минут, выезд на дом",
  },
};

function inferOfferType(product?: Product | null): OfferType {
  if (!product) {
    return "flowers";
  }
  if (product.is_food) {
    return "sweets";
  }

  const serviceKeywords = ["услуг", "мастер", "маникюр", "стриж", "ремонт", "выезд"];
  const title = (product.title ?? "").toLowerCase();
  if (serviceKeywords.some((keyword) => title.includes(keyword))) {
    return "services";
  }
  return "flowers";
}

function normalizeProductGallery(product?: Product | null): string[] {
  if (!product?.gallery || !Array.isArray(product.gallery)) {
    return [];
  }

  return (product.gallery as unknown[])
    .filter((item): item is string => typeof item === "string" && item.length > 0)
    .filter((item: string, index: number, source: string[]) => source.indexOf(item) === index);
}

function normalizeOptionalNumber(value: string): number | null {
  if (value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function ProductForm({ shopId, categories, product }: ProductFormProps) {
  const createProductMutation = useCreateProduct(shopId);
  const updateProductMutation = useUpdateProduct(shopId);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [values, setValues] = useState<ProductFormValues>(() => {
    const mediaUrls = normalizeProductGallery(product);
    const existingCover = product?.image_url ?? "";
    const computedCover =
      existingCover ||
      mediaUrls.find((url) => !/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) ||
      "";

    return {
      offerType: inferOfferType(product),
      title: product?.title ?? "",
      shortDescription: product?.short_description ?? "",
      description: product?.description ?? "",
      sizeLabel: product?.size_label ?? "",
      isFood: product?.is_food ?? false,
      weightGrams: product?.weight_grams?.toString() ?? "",
      price: product?.price?.toString() ?? "",
      oldPrice: product?.old_price?.toString() ?? "",
      stockStatus: (product?.stock_status as ProductFormValues["stockStatus"]) ?? "in_stock",
      categoryId: product?.category_id ?? "",
      mediaUrls,
      imageUrl: computedCover,
      featured: product?.featured ?? false,
      isActive: product?.is_active ?? true,
    };
  });

  const typeMeta = offerTypeMeta[values.offerType];
  const isService = values.offerType === "services";
  const isPending = product ? updateProductMutation.isPending : createProductMutation.isPending;

  const mediaStats = useMemo(() => {
    let photos = 0;
    let videos = 0;
    values.mediaUrls.forEach((url) => {
      if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) {
        videos += 1;
      } else {
        photos += 1;
      }
    });
    return { photos, videos };
  }, [values.mediaUrls]);

  function updateValue<Key extends keyof ProductFormValues>(
    key: Key,
    nextValue: ProductFormValues[Key],
  ) {
    setValues((current) => ({
      ...current,
      [key]: nextValue,
    }));
  }

  function applyOfferType(nextType: OfferType) {
    setValues((current) => {
      const enforceFood = nextType === "sweets";
      return {
        ...current,
        offerType: nextType,
        isFood: enforceFood ? true : current.isFood,
        weightGrams: enforceFood ? current.weightGrams : "",
      };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const parsed = productSchema.safeParse({
      title: values.title,
      description: values.description,
      shortDescription: values.shortDescription,
      sizeLabel: values.sizeLabel,
      isFood: values.isFood,
      weightGrams: values.isFood ? normalizeOptionalNumber(values.weightGrams) : null,
      price: values.price,
      oldPrice: normalizeOptionalNumber(values.oldPrice),
      imageUrl: values.imageUrl,
      gallery: values.mediaUrls,
      stockStatus: values.stockStatus,
      featured: values.featured,
      categoryId: values.categoryId || null,
      isActive: values.isActive,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Проверьте данные товара.");
      return;
    }

    const payload = {
      title: parsed.data.title,
      description: parsed.data.description,
      short_description: parsed.data.shortDescription,
      size_label: parsed.data.sizeLabel ? parsed.data.sizeLabel : null,
      is_food: parsed.data.isFood,
      weight_grams: parsed.data.isFood ? (parsed.data.weightGrams ?? null) : null,
      price: parsed.data.price,
      old_price:
        parsed.data.oldPrice === null || Number.isNaN(parsed.data.oldPrice)
          ? null
          : parsed.data.oldPrice,
      image_url: parsed.data.imageUrl ? parsed.data.imageUrl : null,
      gallery: parsed.data.gallery,
      stock_status: parsed.data.stockStatus,
      featured: parsed.data.featured,
      category_id: parsed.data.categoryId ? parsed.data.categoryId : null,
      is_active: parsed.data.isActive,
    };

    try {
      if (product) {
        await updateProductMutation.mutateAsync({ productId: product.id, ...payload });
        setFormSuccess("Товар обновлён.");
      } else {
        await createProductMutation.mutateAsync(payload);
        setFormSuccess("Товар создан.");
      }
    } catch (error) {
      setFormError(
        getErrorMessage(error, product ? "Не удалось обновить товар." : "Не удалось создать товар."),
      );
    }
  }

  return (
    <Card className="overflow-hidden border-white/85 bg-white/92 shadow-[0_30px_80px_rgba(187,156,152,0.14)]">
      <CardHeader className="border-b border-white/80 bg-[linear-gradient(140deg,rgba(249,238,244,0.92)_0%,rgba(243,249,240,0.92)_50%,rgba(255,250,248,0.95)_100%)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-2xl">
              {product ? "Редактирование карточки" : "Создание карточки"}
            </CardTitle>
            <CardDescription className="mt-1">
              Flowow-стиль: чистая структура, выразительные медиа и быстрый сценарий публикации.
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-white/85">
              Фото: {mediaStats.photos}
            </Badge>
            <Badge variant="outline" className="bg-white/85">
              Видео: {mediaStats.videos}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="grid gap-6">
              <section className="rounded-[1.5rem] border border-white/85 bg-[linear-gradient(150deg,rgba(255,255,255,0.9)_0%,rgba(251,246,248,0.85)_100%)] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Формат карточки
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {(Object.keys(offerTypeMeta) as OfferType[]).map((type) => {
                    const meta = offerTypeMeta[type];
                    const Icon = meta.icon;
                    const selected = values.offerType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => applyOfferType(type)}
                        className={cn(
                          "rounded-[1.1rem] border p-4 text-left transition",
                          selected
                            ? "border-primary bg-white shadow-[0_12px_30px_rgba(111,145,113,0.16)]"
                            : "border-border bg-white/80 hover:border-primary/40 hover:bg-white",
                        )}
                      >
                        <Icon className="h-5 w-5 text-primary" />
                        <p className="mt-3 text-sm font-semibold">{meta.label}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{meta.hint}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-[1.5rem] border border-white/85 bg-white/86 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Контент
                </p>
                <div className="mt-4 grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Название</Label>
                    <Input
                      id="title"
                      name="title"
                      value={values.title}
                      onChange={(event) => updateValue("title", event.target.value)}
                      placeholder="Например: Букет Розовый рассвет / Маникюр + укрепление"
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
                      placeholder={typeMeta.shortPlaceholder}
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="description">Подробное описание</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={values.description}
                      onChange={(event) => updateValue("description", event.target.value)}
                      placeholder={typeMeta.descPlaceholder}
                      className="min-h-[150px]"
                      required
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-[1.5rem] border border-white/85 bg-white/86 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Медиа
                </p>
                <div className="mt-4">
                  <ProductMediaUploader
                    shopId={shopId}
                    mediaUrls={values.mediaUrls}
                    coverImageUrl={values.imageUrl}
                    onMediaUrlsChange={(nextValue) => updateValue("mediaUrls", nextValue)}
                    onCoverImageChange={(nextValue) => updateValue("imageUrl", nextValue)}
                    onUploadingChange={setIsUploading}
                  />
                </div>
              </section>

              <section className="rounded-[1.5rem] border border-white/85 bg-white/86 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                  Цена и параметры
                </p>
                <div className="mt-4 grid gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="price">{isService ? "Цена услуги" : "Цена"}</Label>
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
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="stockStatus">{isService ? "Доступность" : "Наличие"}</Label>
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
                      <option value="in_stock">{isService ? "Доступно" : "В наличии"}</option>
                      <option value="low_stock">
                        {isService ? "Мало слотов" : "Мало в наличии"}
                      </option>
                      <option value="out_of_stock">
                        {isService ? "Недоступно" : "Нет в наличии"}
                      </option>
                    </select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="sizeLabel">{typeMeta.sizeLabelText}</Label>
                    <Input
                      id="sizeLabel"
                      name="sizeLabel"
                      value={values.sizeLabel}
                      onChange={(event) => updateValue("sizeLabel", event.target.value)}
                      placeholder={typeMeta.sizePlaceholder}
                      maxLength={40}
                    />
                  </div>

                  <div className="rounded-[1rem] border border-white/80 bg-secondary/20 p-4">
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        name="isFood"
                        checked={values.isFood}
                        onChange={(event) => {
                          const nextIsFood = event.target.checked;
                          setValues((current) => ({
                            ...current,
                            isFood: nextIsFood,
                            offerType: nextIsFood ? "sweets" : current.offerType,
                            weightGrams: nextIsFood ? current.weightGrams : "",
                          }));
                        }}
                      />
                      Пищевой товар
                    </label>

                    <div className="mt-3 grid gap-2">
                      <Label htmlFor="weightGrams">Вес (г)</Label>
                      <Input
                        id="weightGrams"
                        name="weightGrams"
                        type="number"
                        min="10"
                        step="1"
                        placeholder="Например: 550"
                        value={values.weightGrams}
                        onChange={(event) => updateValue("weightGrams", event.target.value)}
                        disabled={!values.isFood}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <aside className="grid content-start gap-4 xl:sticky xl:top-24">
              <section className="rounded-[1.4rem] border border-white/85 bg-[linear-gradient(150deg,rgba(250,240,245,0.88)_0%,rgba(243,249,240,0.9)_100%)] p-4">
                <p className="text-sm font-semibold">Публикация</p>
                <div className="mt-3 grid gap-3">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      name="featured"
                      checked={values.featured}
                      onChange={(event) => updateValue("featured", event.target.checked)}
                    />
                    Рекомендуемая карточка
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
              </section>

              <section className="rounded-[1.4rem] border border-white/85 bg-white/90 p-4">
                <p className="text-sm font-semibold">Flowow-фишки</p>
                <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
                  <p className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                    Первую обложку ставьте с крупным объектом и мягким фоном.
                  </p>
                  <p className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                    Добавляйте короткое видео процесса, это заметно повышает отклик.
                  </p>
                  <p className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                    В первых 90 символах описания дайте главную ценность.
                  </p>
                </div>
              </section>

              <section className="rounded-[1.4rem] border border-white/85 bg-white/90 p-4 text-sm text-muted-foreground">
                <p>Slug создаётся автоматически по названию.</p>
                {isUploading ? (
                  <p className="mt-2 text-foreground">Идёт загрузка медиа, дождитесь завершения.</p>
                ) : null}
              </section>
            </aside>
          </div>

          <section className="rounded-[1.5rem] border border-white/85 bg-white/86 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Категория
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateValue("categoryId", "")}
                className={cn(
                  "rounded-[1rem] border p-3 text-left transition",
                  values.categoryId === ""
                    ? "border-primary bg-primary/6"
                    : "border-border bg-white hover:border-primary/40",
                )}
              >
                <p className="text-sm font-medium">Без категории</p>
                <p className="mt-1 text-xs text-muted-foreground">Покажется в общем каталоге</p>
              </button>

              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => updateValue("categoryId", category.id)}
                  className={cn(
                    "rounded-[1rem] border p-3 text-left transition",
                    values.categoryId === category.id
                      ? "border-primary bg-primary/6"
                      : "border-border bg-white hover:border-primary/40",
                  )}
                >
                  <p className="text-sm font-medium">{category.title}</p>
                  {values.categoryId === category.id ? (
                    <p className="mt-1 text-xs text-primary">Выбрано</p>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">Использовать категорию</p>
                  )}
                </button>
              ))}
            </div>
          </section>

          <ActionMessage error={formError} success={formSuccess} />
          <SubmitButton pendingLabel={product ? "Сохранение..." : "Создание..."} pending={isPending} disabled={isUploading}>
            <Sparkles className="mr-2 h-4 w-4" />
            {product ? "Сохранить карточку" : "Создать карточку"}
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
