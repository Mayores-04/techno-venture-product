import { getAdminClient } from "@/src/lib/supabase/admin";
import { isSupabaseConfigured } from "@/src/lib/supabase/server";
import { parseProductInput } from "@/src/lib/validation";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  const { supabase, user, error: accessError } = await getAdminClient();
  if (!user) {
    return Response.json({ error: accessError }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const product = parseProductInput(body);
  if (!product) {
    return Response.json({ error: "Provide a product name, barcode, non-negative price, and whole-number stock." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("products")
    .insert(product)
    .select("*")
    .single();

  if (error) {
    console.error("Could not create product.", error);
    const status = error.code === "23505" ? 409 : 500;
    return Response.json({ error: error.code === "23505" ? "A product with this barcode already exists." : "Could not save this product." }, { status });
  }

  return Response.json({ product: data }, { status: 201 });
}
