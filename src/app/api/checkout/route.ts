import { createSupabaseServerClient, isSupabaseConfigured } from "@/src/lib/supabase/server";
import { mapProductRow } from "@/src/lib/products";
import { isDemoPaymentMethod } from "@/src/lib/payments";
import type { Json } from "@/src/types/database";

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
    console.error("Could not load checkout product catalog.", error);
    return Response.json({ error: "Could not load the product catalog." }, { status: 500 });
  }
  return Response.json({ products: data.map(mapProductRow) });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured. See /setup." }, { status: 503 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Provide items and confirm a demo payment method." },
      { status: 400 },
    );
  }

  const checkout = body as {
    items?: unknown;
    paymentMethod?: unknown;
    demoPaymentConfirmed?: unknown;
    checkoutId?: unknown;
  };
  if (
    !Array.isArray(checkout.items) ||
    checkout.items.length === 0 ||
    checkout.items.length > 50 ||
    checkout.demoPaymentConfirmed !== true ||
    !isDemoPaymentMethod(checkout.paymentMethod) ||
    typeof checkout.checkoutId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(checkout.checkoutId) ||
    !checkout.items.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.barcode === "string" &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 999,
    )
  ) {
    return Response.json(
      { error: "Provide valid items and confirm a supported demo payment method." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("complete_demo_sale", {
    p_checkout_id: checkout.checkoutId,
    p_payment_method: checkout.paymentMethod,
    p_items: checkout.items as Json,
  });

  if (error) {
    if (error.message.includes("INSUFFICIENT_STOCK")) {
      return Response.json(
        { error: "There is not enough stock to complete this sale. Please update the cart." },
        { status: 409 },
      );
    }
    if (error.message.includes("BARCODE_NOT_FOUND")) {
      return Response.json({ error: "One or more products are no longer available." }, { status: 409 });
    }
    if (error.message.includes("INVALID_ITEMS")) {
      return Response.json({ error: "The cart contains invalid items." }, { status: 400 });
    }
    if (error.message.includes("INVALID_PAYMENT_METHOD")) {
      return Response.json({ error: "Choose a supported demo payment method." }, { status: 400 });
    }
    if (error.message.includes("CHECKOUT_ID_REUSED")) {
      return Response.json({ error: "This checkout was already submitted with another payment method." }, { status: 409 });
    }

    console.error("Could not complete demo checkout.", error);
    return Response.json({ error: "Checkout could not be completed. Please retry." }, { status: 500 });
  }

  return Response.json(
    {
      receipt: data,
    },
    { status: 201 },
  );
}