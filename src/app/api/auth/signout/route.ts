import { createSupabaseServerClient, isSupabaseConfigured } from "@/src/lib/supabase/server";

export async function POST() {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Could not sign out admin session.", error);
    return Response.json({ error: "Could not sign out. Please retry." }, { status: 500 });
  }

  return Response.json({ signedOut: true });
}
