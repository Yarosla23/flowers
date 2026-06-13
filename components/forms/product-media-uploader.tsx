"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Star, Trash2, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { isVideoUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

type ProductMediaUploaderProps = {
  shopId: string;
  mediaUrls: string[];
  coverImageUrl: string;
  onMediaUrlsChange: (nextValue: string[]) => void;
  onCoverImageChange: (nextValue: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
};

type UploadSummary = {
  uploaded: number;
  skipped: number;
};

const TEN_MB = 10 * 1024 * 1024;
const MAX_MEDIA_ITEMS = 16;

async function compressImage(file: File) {
  if (!file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) {
      return file;
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", 0.82);
    });

    if (!blob || blob.size >= file.size) {
      return file;
    }

    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, {
      type: "image/webp",
    });
  } catch {
    return file;
  }
}

async function uploadFileToStorage(_shopId: string, file: File) {
  const preparedFile = file.type.startsWith("image/") ? await compressImage(file) : file;
  const body = new FormData();
  body.append("file", preparedFile);
  const response = await fetch("/api/upload", { method: "POST", body });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "Не удалось загрузить файл.");
  }
  return data.url as string;
}

export function ProductMediaUploader({
  shopId,
  mediaUrls,
  coverImageUrl,
  onMediaUrlsChange,
  onCoverImageChange,
  onUploadingChange,
}: ProductMediaUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const mediaItems = useMemo(
    () =>
      mediaUrls.map((url): { url: string; kind: "video" | "image" } => ({
        url,
        kind: isVideoUrl(url) ? "video" : "image",
      })),
    [mediaUrls],
  );

  async function uploadFiles(files: File[]): Promise<UploadSummary> {
    let uploaded = 0;
    let skipped = 0;
    const nextUrls = [...mediaUrls];

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      setProgress({ current: index + 1, total: files.length });

      if (isVideoUrl(file.name) && file.size > TEN_MB) {
        skipped += 1;
        continue;
      }

      try {
        const url = await uploadFileToStorage(shopId, file);
        if (!nextUrls.includes(url)) {
          nextUrls.push(url);
          uploaded += 1;
        }
      } catch (uploadError) {
        setError(
          uploadError instanceof Error ? uploadError.message : "Не удалось загрузить файл.",
        );
      }
    }

    onMediaUrlsChange(nextUrls);

    const firstImage = nextUrls.find((url) => !isVideoUrl(url)) ?? "";
    if (!coverImageUrl || !nextUrls.includes(coverImageUrl)) {
      onCoverImageChange(firstImage);
    }

    return { uploaded, skipped };
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label>Галерея</Label>
        <p className="text-xs text-muted-foreground">
          До {MAX_MEDIA_ITEMS} файлов, видео до 10MB
        </p>
      </div>

      <div className="rounded-[1.4rem] border border-white/85 bg-[linear-gradient(145deg,rgba(255,255,255,0.88)_0%,rgba(251,246,248,0.86)_55%,rgba(244,250,242,0.84)_100%)] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/85 bg-white px-4 py-2 text-sm font-semibold shadow-sm transition hover:bg-secondary/35">
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            Добавить фото и видео
            <input
              className="sr-only"
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime"
              multiple
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                if (files.length === 0) {
                  return;
                }

                if (mediaUrls.length >= MAX_MEDIA_ITEMS) {
                  setError(`Достигнут лимит: ${MAX_MEDIA_ITEMS} файлов.`);
                  event.target.value = "";
                  return;
                }

                const allowedSlots = Math.max(0, MAX_MEDIA_ITEMS - mediaUrls.length);
                const batch = files.slice(0, allowedSlots);
                setError(null);
                setInfo(null);
                setIsUploading(true);
                onUploadingChange?.(true);

                void uploadFiles(batch)
                  .then(({ uploaded, skipped }) => {
                    if (uploaded > 0 || skipped > 0) {
                      setInfo(
                        skipped > 0
                          ? `Добавлено ${uploaded}, пропущено ${skipped} (видео больше 10MB).`
                          : `Добавлено файлов: ${uploaded}.`,
                      );
                    }
                  })
                  .finally(() => {
                    setIsUploading(false);
                    setProgress(null);
                    onUploadingChange?.(false);
                    event.target.value = "";
                  });
              }}
            />
          </label>

          {progress ? (
            <p className="text-sm text-muted-foreground">
              Загрузка {progress.current}/{progress.total}
            </p>
          ) : null}
        </div>

        {mediaItems.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {mediaItems.map((item, index) => {
              const isCover = coverImageUrl === item.url && item.kind === "image";

              return (
                <div
                  key={`${item.url}-${index}`}
                  className="group rounded-[1.1rem] border border-white/90 bg-white/92 p-2 shadow-[0_10px_30px_rgba(190,160,155,0.12)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[0.95rem] bg-secondary/35">
                    {item.kind === "video" ? (
                      <video
                        src={item.url}
                        controls
                        className="h-full w-full object-cover"
                        preload="metadata"
                      />
                    ) : (
                      <Image
                        src={item.url}
                        alt={`Медиа ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    )}

                    <div className="absolute left-2 top-2 flex items-center gap-2">
                      {item.kind === "video" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
                          <Video className="h-3 w-3" />
                          Видео
                        </span>
                      ) : null}
                      {isCover ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-2 py-1 text-[11px] font-semibold text-primary-foreground">
                          <Star className="h-3 w-3" />
                          Обложка
                        </span>
                      ) : null}
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-2 h-8 w-8 rounded-full bg-white/92 text-foreground shadow-sm hover:bg-white"
                      onClick={() => {
                        const nextUrls = mediaUrls.filter((url) => url !== item.url);
                        onMediaUrlsChange(nextUrls);
                        if (coverImageUrl === item.url) {
                          const nextCover = nextUrls.find((url) => !isVideoUrl(url)) ?? "";
                          onCoverImageChange(nextCover);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="mt-2">
                    {item.kind === "image" ? (
                      <Button
                        type="button"
                        variant={isCover ? "default" : "outline"}
                        size="sm"
                        onClick={() => onCoverImageChange(item.url)}
                        className={cn(
                          "h-8 w-full justify-center rounded-full px-3 text-xs",
                          isCover && "border-primary",
                        )}
                      >
                        <Star className="mr-1.5 h-3.5 w-3.5" />
                        {isCover ? "Текущая обложка" : "Сделать обложкой"}
                      </Button>
                    ) : (
                      <p className="px-1 text-xs text-muted-foreground">
                        Видео используется в карточке и в деталях товара.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-white/80 px-4 py-3 text-sm text-muted-foreground">
            Добавьте материалы для карточки: минимум 3 фото и 1 короткое видео работают лучше всего.
          </p>
        )}

        {info ? <p className="mt-3 text-sm text-success">{info}</p> : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}
