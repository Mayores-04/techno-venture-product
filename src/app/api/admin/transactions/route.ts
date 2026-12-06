import { getAdminClient } from "@/src/lib/supabase/admin";
import { isSupabaseConfigured } from "@/src/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  const { supabase, user, error: accessError } = await getAdminClient();
  if (!user) {
    return Response.json({ error: accessError }, { status: 403 });
  }

  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Could not load transaction history.", error);
    return Response.json({ error: "Could not load transaction history." }, { status: 500 });
  }

  if (transactions.length === 0) {
    return Response.json({ transactions: [] });
  }

  const { data: items, error: itemsError } = await supabase
    .from("transaction_items")
    .select("*")
    .in("transaction_id", transactions.map((transaction) => transaction.id));

  if (itemsError) {
    console.error("Could not load transaction items.", itemsError);
    return Response.json({ error: "Could not load transaction details." }, { status: 500 });
  }

  return Response.json({
    transactions: transactions.map((transaction) => ({
      ...transaction,
      total: Number(transaction.total),
      items: items
        .filter((item) => item.transaction_id === transaction.id)
        .map((item) => ({
          ...item,
          unit_price: Number(item.unit_price),
          subtotal: Number(item.subtotal),
        })),
    })),
  });
}
