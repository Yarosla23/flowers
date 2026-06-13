export type ProductMediaKind = "image" | "video";

export type ProductMediaItem = {
  kind: ProductMediaKind;
  url: string;
};

const VIDEO_URL_PATTERN = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

export function isVideoUrl(url: string) {
  return VIDEO_URL_PATTERN.test(url);
}

export function getProductMedia(
  imageUrl: string | null | undefined,
  gallery: string[] | null | undefined,
): ProductMediaItem[] {
  const orderedUrls = [imageUrl, ...(gallery ?? [])].filter(
    (item): item is string => typeof item === "string" && item.length > 0,
  );

  const uniqueUrls = Array.from(new Set(orderedUrls));
  return uniqueUrls.map((url) => ({
    kind: isVideoUrl(url) ? "video" : "image",
    url,
  }));
}
