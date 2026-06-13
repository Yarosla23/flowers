import type { Json } from "@/types/domain";

export type ProductMediaKind = "image" | "video";

export type ProductMediaItem = {
  kind: ProductMediaKind;
  url: string;
};

const VIDEO_URL_PATTERN = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

export function isVideoUrl(url: string) {
  return VIDEO_URL_PATTERN.test(url);
}

export function parseGalleryUrls(gallery: Json | null | undefined): string[] {
  if (!Array.isArray(gallery)) {
    return [];
  }

  return gallery
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }

      if (
        item &&
        typeof item === "object" &&
        "url" in item &&
        typeof item.url === "string"
      ) {
        return item.url;
      }

      return null;
    })
    .filter((item): item is string => typeof item === "string" && item.length > 0);
}

export function getProductMedia(
  imageUrl: string | null | undefined,
  gallery: Json | null | undefined,
): ProductMediaItem[] {
  const orderedUrls = [imageUrl, ...parseGalleryUrls(gallery)].filter(
    (item): item is string => typeof item === "string" && item.length > 0,
  );

  const uniqueUrls = Array.from(new Set(orderedUrls));
  return uniqueUrls.map((url) => ({
    kind: isVideoUrl(url) ? "video" : "image",
    url,
  }));
}
