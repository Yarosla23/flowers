"use client";

import { createPortal } from "react-dom";
import {
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";
import { Plus, X } from "lucide-react";

import { createCategoryAction, updateCategoryAction } from "@/actions/categories";
import type { ActionState } from "@/actions/shared";
import { ActionMessage } from "@/components/forms/action-message";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/types/domain";

type CategoryFormValues = {
  title: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
};

type CategoryFormProps = {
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
  sortOrder: String(category?.sortOrder ?? 0),
  isActive: category?.isActive ?? true,
});

export function CategoryForm({
  category,
  trigger,
  triggerVariant,
  triggerSize,
  triggerClassName,
  hideTrigger = false,
  open,
  onOpenChange,
}: CategoryFormProps) {
  const [state, setState] = useState<ActionState>({});
  const [internalOpen, setInternalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const initialValues = useMemo(() => createInitialValues(category), [category]);
  const [values, setValues] = useState<CategoryFormValues>(initialValues);
  const isControlled = typeof open === "boolean";
  const isOpen = isControlled ? open : internalOpen;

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
        setState({});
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
    setState({});
    setValues(initialValues);
    setDialogOpen(true);
  }

  function closeDialog() {
    setState({});
    setValues(initialValues);
    setDialogOpen(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (category) {
      formData.set("categoryId", category.id);
    }

    startTransition(async () => {
      const result = category
        ? await updateCategoryAction({}, formData)
        : await createCategoryAction({}, formData);

      setState(result);

      if (result.success) {
        if (!category) {
          formRef.current?.reset();
        }

        setValues(initialValues);
        closeDialog();
      }
    });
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

                    <ActionMessage state={state} />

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
