"use client";

import { createPortal } from "react-dom";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Plus, X } from "lucide-react";

import { createCategoryAction } from "@/actions/categories";
import type { ActionState } from "@/actions/shared";
import { ActionMessage } from "@/components/forms/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialValues = {
  title: "",
  description: "",
  sortOrder: "0",
  isActive: true,
};

export function CategoryForm() {
  const [state, setState] = useState<ActionState>({});
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(initialValues);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await createCategoryAction({}, formData);
      setState(result);

      if (result.success) {
        formRef.current?.reset();
        setValues(initialValues);
        setIsOpen(false);
      }
    });
  }

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Новая категория
      </Button>

      {typeof document !== "undefined" && isOpen
        ? createPortal(
            <div className="fixed inset-0 z-[100]">
              <div
                className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
                onClick={() => setIsOpen(false)}
              />
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <div className="w-full max-w-2xl rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-2xl">
                  <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl font-semibold">Новая категория</h2>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Создайте подборку для витрины. Технический адрес сформируется автоматически.
                      </p>
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="title">Название</Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder="День рождения"
                        value={values.title}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, title: event.target.value }))
                        }
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="description">Краткое описание</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Например: яркие букеты для праздника, шарики и открытки."
                        value={values.description}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, description: event.target.value }))
                        }
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="sortOrder">Порядок сортировки</Label>
                        <Input
                          id="sortOrder"
                          name="sortOrder"
                          type="number"
                          value={values.sortOrder}
                          onChange={(event) =>
                            setValues((current) => ({ ...current, sortOrder: event.target.value }))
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

                    <div className="rounded-2xl bg-secondary/45 p-4 text-sm text-muted-foreground">
                      Адрес категории нужен только для внутренней работы витрины. Вручную заполнять его не нужно.
                    </div>

                    <ActionMessage state={state} />

                    <div className="flex justify-end gap-3">
                      <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                        Отмена
                      </Button>
                      <Button type="submit" disabled={isPending}>
                        {isPending ? "Создание..." : "Создать категорию"}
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
