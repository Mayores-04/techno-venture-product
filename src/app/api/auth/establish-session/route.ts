import { createSupabaseServerClient, isSupabaseConfigured } from "@/src/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The invitation request is invalid." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    !("type" in body) ||
    (body.type !== "invite" && body.type !== "recovery") ||
    !("accessToken" in body) ||
    typeof body.accessToken !== "string" ||
    !body.accessToken ||
    !("refreshToken" in body) ||
    typeof body.refreshToken !== "string" ||
    !body.refreshToken
  ) {
    return Response.json({ error: "The invitation link is invalid or expired." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.setSession({
    access_token: body.accessToken,
    refresh_token: body.refreshToken,
  });

  if (error || !data.user) {
    return Response.json({ error: "This invitation session is invalid or expired. Ask for a new invitation." }, { status: 400 });
  }

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (membershipError || !membership) {
    await supabase.auth.signOut();
    if (membershipError) {
      console.error("Could not verify admin membership after invitation.", membershipError);
      return Response.json({ error: "Could not verify admin access. Please contact the store owner." }, { status: 503 });
    }

    return Response.json({ error: "This account does not have admin access." }, { status: 403 });
  }

  return Response.json({ established: true });
}
