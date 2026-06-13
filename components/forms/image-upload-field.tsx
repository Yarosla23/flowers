"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { ImagePlus, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ImageUploadFieldProps = {
  shopId: string;
  folder: "products" | "branding";
  label: string;
  inputName: string;
  defaultValue?: string | null;
  value?: string;
  onValueChange?: (value: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
};

async function compressImage(file: File) {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext("2d");
    if (!context) {
      return file;
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.82);
    });

    if (!blob) {
      return file;
    }

    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, {
      type: "image/webp",
    });
  } catch {
    return file;
  }
}


export function ImageUploadField({
  shopId,
  folder,
  label,
  inputName,
  defaultValue,
  value: controlledValue,
  onValueChange,
  onUploadingChange,
}: ImageUploadFieldProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const value = controlledValue ?? internalValue;

  function setValue(nextValue: string) {
    if (controlledValue === undefined) {
      setInternalValue(nextValue);
    }

    onValueChange?.(nextValue);
  }

  return (
    <div className="grid gap-3">
      <Label>{label}</Label>
      <div className="flex flex-col gap-4 rounded-[1.25rem] border border-dashed border-border p-4">
        {value ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-secondary/40">
            <Image src={value} alt={label} fill className="object-cover" />
          </div>
        ) : null}

        <Input type="hidden" name={inputName} value={value} readOnly />

        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-white px-4 py-3 text-sm font-medium shadow-sm transition hover:bg-secondary/35">
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          Загрузить изображение
          <input
            className="sr-only"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) {
                return;
              }

              startTransition(async () => {
                setError(null);
                onUploadingChange?.(true);
                try {
                  const preparedFile = await compressImage(file);
                  const body = new FormData();
                  body.append("file", preparedFile);
                  const response = await fetch("/api/upload", { method: "POST", body });
                  const data = await response.json();
                  if (!response.ok) {
                    setError(data.error ?? "Не удалось загрузить изображение.");
                    return;
                  }
                  setValue(data.url);
                } catch (uploadError) {
                  setError(
                    uploadError instanceof Error
                      ? uploadError.message
                      : "Не удалось загрузить изображение. Попробуйте другой файл.",
                  );
                } finally {
                  onUploadingChange?.(false);
                  event.target.value = "";
                }
              });
            }}
          />
        </label>

        {value && !error ? (
          <p className="text-sm text-success">
            Изображение загружено и будет сохранено вместе с товаром.
          </p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}
