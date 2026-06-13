import { createPortal } from "react-dom";
import {
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import { Plus, X } from "lucide-react";

import { ActionMessage } from "@/components/forms/action-message";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateCategory, useUpdateCategory } from "@/hooks/api/use-categories";
import { getErrorMessage } from "@/lib/errors";
import { categorySchema } from "@/lib/validators/catalog";
import type { Category } from "@/types/domain";

type CategoryFormValues = {
  title: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
};

type CategoryFormProps = {
  shopId: string;
  category?: Category;
  trigger?: ReactElement<{ onClick?: () => void }> | null;
  triggerVariant?: ButtonProps["variant"];
  triggerSize?: ButtonProps["size"];
  triggerClassName?: string;
  hideTrigger?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const createInitialValues = (category?: Category): CategoryFormValues => ({
  title: category?.title ?? "",
  description: category?.description ?? "",
  sortOrder: String(category?.sort_order ?? 0),
  isActive: category?.is_active ?? true,
});

export function CategoryForm({
  shopId,
  category,
  trigger,
  triggerVariant,
  triggerSize,
  triggerClassName,
  hideTrigger = false,
  open,
  onOpenChange,
}: CategoryFormProps) {
  const createCategoryMutation = useCreateCategory(shopId);
  const updateCategoryMutation = useUpdateCategory(shopId);
  const [formError, setFormError] = useState<string | null>(null);
  const [internalOpen, setInternalOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const initialValues = useMemo(() => createInitialValues(category), [category]);
  const [values, setValues] = useState<CategoryFormValues>(initialValues);
  const isControlled = typeof open === "boolean";
  const isOpen = isControlled ? open : internalOpen;
  const isPending = category ? updateCategoryMutation.isPending : createCategoryMutation.isPending;

  const isEditing = Boolean(category);
  const title = isEditing ? "Редактировать категорию" : "Новая категория";
  const description = isEditing
    ? "Обновите название, описание, порядок и видимость категории на витрине."
    : "Создайте подборку для витрины. Технический адрес сформируется автоматически.";
  const submitLabel = isEditing ? "Сохранить изменения" : "Создать категорию";
  const pendingLabel = isEditing ? "Сохранение..." : "Создание...";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFormError(null);
        setValues(initialValues);
        onOpenChange?.(false);
        if (!isControlled) {
          setInternalOpen(false);
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [initialValues, isControlled, isOpen, onOpenChange]);

  function setDialogOpen(nextOpen: boolean) {
    onOpenChange?.(nextOpen);

    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
  }

  function openDialog() {
    setFormError(null);
    setValues(initialValues);
    setDialogOpen(true);
  }

  function closeDialog() {
    setFormError(null);
    setValues(initialValues);
    setDialogOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const formData = new FormData(event.currentTarget);

    const parsed = categorySchema.safeParse({
      title: formData.get("title"),
      description:
        typeof formData.get("description") === "string" ? formData.get("description") : "",
      sortOrder: formData.get("sortOrder"),
      isActive: formData.get("isActive") === "on",
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Проверьте данные категории.");
      return;
    }

    const payload = {
      title: parsed.data.title,
      description: parsed.data.description ? parsed.data.description : null,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    };

    try {
      if (category) {
        await updateCategoryMutation.mutateAsync({ categoryId: category.id, ...payload });
      } else {
        await createCategoryMutation.mutateAsync(payload);
      }

      if (!category) {
        formRef.current?.reset();
      }

      setValues(initialValues);
      closeDialog();
    } catch (error) {
      setFormError(getErrorMessage(error, category ? "Не удалось обновить категорию." : "Не удалось создать категорию."));
    }
  }

  const defaultTrigger = isEditing ? (
    <Button
      type="button"
      variant={triggerVariant ?? "ghost"}
      size={triggerSize ?? "sm"}
      className={triggerClassName}
      onClick={openDialog}
    >
      Редактировать
    </Button>
  ) : (
    <Button
      type="button"
      variant={triggerVariant}
      size={triggerSize}
      className={triggerClassName}
      onClick={openDialog}
    >
      <Plus className="mr-2 h-4 w-4" />
      Новая категория
    </Button>
  );

  const renderedTrigger =
    trigger && isValidElement(trigger)
      ? cloneElement(trigger, {
          onClick: openDialog,
        })
      : defaultTrigger;

  return (
    <>
      {hideTrigger ? null : renderedTrigger}

      {typeof document !== "undefined" && isOpen
        ? createPortal(
            <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-labelledby={`category-modal-title-${category?.id ?? "new"}`}>
              <div
                className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
                onClick={closeDialog}
              />
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <div className="w-full max-w-2xl rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                      <h2 id={`category-modal-title-${category?.id ?? "new"}`} className="font-display text-2xl font-semibold">{title}</h2>
                      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={closeDialog}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor={`title-${category?.id ?? "new"}`}>Название</Label>
                      <Input
                        id={`title-${category?.id ?? "new"}`}
                        name="title"
                        placeholder="День рождения"
                        maxLength={40}
                        value={values.title}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, title: event.target.value }))
                        }
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor={`description-${category?.id ?? "new"}`}>Краткое описание</Label>
                      <Textarea
                        id={`description-${category?.id ?? "new"}`}
                        name="description"
                        placeholder="Например: яркие букеты для праздника, шарики и открытки."
                        value={values.description}
                        onChange={(event) =>
                          setValues((current) => ({
                            ...current,
                            description: event.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor={`sort-order-${category?.id ?? "new"}`}>Порядок сортировки</Label>
                        <Input
                          id={`sort-order-${category?.id ?? "new"}`}
                          name="sortOrder"
                          type="number"
                          value={values.sortOrder}
                          onChange={(event) =>
                            setValues((current) => ({
                              ...current,
                              sortOrder: event.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="flex items-end">
                        <label className="flex items-center gap-2 text-sm font-medium">
                          <input
                            type="checkbox"
                            name="isActive"
                            checked={values.isActive}
                            onChange={(event) =>
                              setValues((current) => ({
                                ...current,
                                isActive: event.target.checked,
                              }))
                            }
                          />
                          Показывать на витрине
                        </label>
                      </div>
                    </div>

                    <ActionMessage error={formError} />

                    <div className="flex justify-end gap-3">
                      <Button type="button" variant="outline" onClick={closeDialog}>
                        Отмена
                      </Button>
                      <Button type="submit" disabled={isPending}>
                        {isPending ? pendingLabel : submitLabel}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
