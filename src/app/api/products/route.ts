import { createSupabaseServerClient, isSupabaseConfigured } from "@/src/lib/supabase/server";
import { mapProductRow } from "@/src/lib/products";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured. See /setup." }, { status: 503 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("name");

  if (error) {
    console.error("Could not load customer product catalog.", error);
    return Response.json({ error: "Could not load the product catalog." }, { status: 500 });
  }

  return Response.json({ products: data.map(mapProductRow) });
}
