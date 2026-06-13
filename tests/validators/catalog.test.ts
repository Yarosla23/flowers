import { describe, expect, it } from "vitest";

import { productSchema } from "@/lib/validators/catalog";

const validProductPayload = {
  title: "Роза премиум",
  description: "Большой букет свежих роз с доставкой в день заказа.",
  shortDescription: "Букет из 25 роз",
  sizeLabel: "40 см",
  isFood: false,
  weightGrams: null,
  price: 3990,
  oldPrice: null,
  imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23",
  gallery: ["https://images.unsplash.com/photo-1518709594023-6eab9bab7b23"],
  stockStatus: "in_stock" as const,
  featured: true,
  categoryId: null,
  isActive: true,
};

describe("productSchema", () => {
  it("accepts non-food product without weight", () => {
    const result = productSchema.safeParse(validProductPayload);
    expect(result.success).toBe(true);
  });

  it("requires weight for food product", () => {
    const result = productSchema.safeParse({
      ...validProductPayload,
      isFood: true,
      weightGrams: null,
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.issues.some((issue) => issue.message === "Для еды укажите граммовку.")).toBe(true);
  });

  it("accepts food product when weight is provided", () => {
    const result = productSchema.safeParse({
      ...validProductPayload,
      isFood: true,
      weightGrams: 500,
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid gallery URLs", () => {
    const result = productSchema.safeParse({
      ...validProductPayload,
      gallery: ["not-an-url"],
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(
      result.error.issues.some(
        (issue) => issue.message === "Каждая ссылка в галерее должна быть корректным URL.",
      ),
    ).toBe(true);
  });
});
