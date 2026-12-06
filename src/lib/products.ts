import type { Database } from "@/src/types/database";

export type Product = {
  id: number;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  category?: string;
  brand?: string;
  description?: string;
  unit?: string;
  size?: string;
  imageUrl?: string;
};

export type CartItem = Product & {
  quantity: number;
};

export type ProductRow = Database["public"]["Tables"]["products"]["Row"];

export function mapProductRow(product: ProductRow): Product {
  return {
    id: product.id,
    barcode: product.barcode,
    name: product.name,
    price: Number(product.price),
    stock: product.stock,
    category: product.category ?? undefined,
    brand: product.brand ?? undefined,
    description: product.description ?? undefined,
    unit: product.unit ?? undefined,
    size: product.size ?? undefined,
    imageUrl: product.image_url ?? undefined,
  };
}

export function normalizeBarcode(value: string): string {
  return value.replace(/\s+/g, "").replace(/[^\dA-Za-z]/g, "").trim();
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}
