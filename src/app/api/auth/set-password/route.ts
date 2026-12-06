import { createSupabaseServerClient, isSupabaseConfigured } from "@/src/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Store database is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The password request is invalid." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    !("password" in body) ||
    typeof body.password !== "string" ||
    body.password.length < 8
  ) {
    return Response.json({ error: "Choose a password with at least 8 characters." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return Response.json({ error: "Your invitation session has expired. Sign in again." }, { status: 401 });
  }

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError) {
    console.error("Could not verify admin membership before setting password.", membershipError);
    return Response.json({ error: "Could not verify admin access. Please try again." }, { status: 503 });
  }

  if (!membership) {
    return Response.json({ error: "This account does not have admin access." }, { status: 403 });
  }

  const { error } = await supabase.auth.updateUser({ password: body.password });
  if (error) {
    console.error("Could not set the invited admin password.", error);
    return Response.json({ error: "Could not set this password. Please try a different one." }, { status: 400 });
  }

  return Response.json({ passwordSet: true });
}
