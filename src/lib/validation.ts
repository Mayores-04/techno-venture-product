import type { ProductValues } from "@/src/types/database";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function optionalText(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  return typeof value === "string" ? value.trim() : undefined;
}

export function parseProductInput(value: unknown): ProductValues | null {
  if (!isRecord(value)) return null;
  const { name, barcode, price, stock } = value;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 160 ||
    typeof barcode !== "string" ||
    !barcode.trim() ||
    barcode.trim().length > 128 ||
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 1_000_000_000 ||
    typeof stock !== "number" ||
    !Number.isSafeInteger(stock) ||
    stock < 0 ||
    stock > 1_000_000
  ) {
    return null;
  }

  const category = optionalText(value.category);
  const brand = optionalText(value.brand);
  const description = optionalText(value.description);
  const unit = optionalText(value.unit);
  const size = optionalText(value.size);

  if ([category, brand, description, unit, size].some((field) => field === undefined)) {
    return null;
  }

  return {
    name: name.trim(),
    barcode: barcode.trim(),
    price,
    stock,
    category: category ?? null,
    brand: brand ?? null,
    description: description ?? null,
    unit: unit ?? null,
    size: size ?? null,
    image_url: null,
    active: true,
  };
}
