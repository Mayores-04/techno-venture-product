import { createSupabaseServerClient } from "@/src/lib/supabase/server";
import type { Product } from "@/src/lib/products";

export async function getStoreProducts(
  options?: { includeInactive?: boolean },
  client?: Awaited<ReturnType<typeof createSupabaseServerClient>>,
) {
  const supabase = client ?? await createSupabaseServerClient();
  let query = supabase.from("products").select("*").order("name");

  if (!options?.includeInactive) {
    query = query.eq("active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Could not load products: ${error.message}`);
  }

  return data.map(
    (product): Product => ({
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
    }),
  );
}
