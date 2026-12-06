import { getAdminClient } from "@/src/lib/supabase/admin";
import { isSupabaseConfigured } from "@/src/lib/supabase/server";
import { parseProductInput } from "@/src/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getProductId(context: RouteContext) {
  const { id } = await context.params;
  const productId = Number(id);
  return Number.isSafeInteger(productId) && productId > 0 ? productId : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  const productId = await getProductId(context);
  if (!productId) {
    return Response.json({ error: "Invalid product id." }, { status: 400 });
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

  if (
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    Object.keys(body).length === 1 &&
    "stock" in body
  ) {
    const stock = (body as { stock: unknown }).stock;
    if (typeof stock !== "number" || !Number.isSafeInteger(stock) || stock < 0 || stock > 1_000_000) {
      return Response.json({ error: "Stock must be a whole number between 0 and 1,000,000." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("products")
      .update({ stock })
      .eq("id", productId)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error("Could not update product stock.", error);
      return Response.json({ error: "Could not update stock." }, { status: 500 });
    }
    if (!data) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }
    return Response.json({ product: data });
  }

  const product = parseProductInput(body);
  if (!product) {
    return Response.json({ error: "Provide a product name, barcode, non-negative price, and whole-number stock." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("products")
    .update(product)
    .eq("id", productId)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("Could not update product.", error);
    const status = error.code === "23505" ? 409 : 500;
    return Response.json({ error: error.code === "23505" ? "A product with this barcode already exists." : "Could not save this product." }, { status });
  }
  if (!data) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  return Response.json({ product: data });
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  const productId = await getProductId(context);
  if (!productId) {
    return Response.json({ error: "Invalid product id." }, { status: 400 });
  }

  const { supabase, user, error: accessError } = await getAdminClient();
  if (!user) {
    return Response.json({ error: accessError }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not delete product.", error);
    return Response.json({ error: "Could not delete this product." }, { status: 500 });
  }
  if (!data) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
