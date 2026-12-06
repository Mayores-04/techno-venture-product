import { createSupabaseServerClient, isSupabaseConfigured } from "@/src/lib/supabase/server";

type LoginCredentials = {
  email: string;
  password: string;
};

function isLoginCredentials(value: unknown): value is LoginCredentials {
  return Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      "email" in value &&
      typeof value.email === "string" &&
      value.email.trim() &&
      "password" in value &&
      typeof value.password === "string" &&
      value.password,
  );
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

  if (!isLoginCredentials(body)) {
    return Response.json({ error: "Enter an email address and password." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.email.trim(),
    password: body.password,
  });

  if (error || !data.user) {
    return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (membershipError) {
    await supabase.auth.signOut();
    console.error("Could not verify admin membership during sign in.", membershipError);
    return Response.json({ error: "Could not verify admin access. Check that the store migration has been applied." }, { status: 503 });
  }

  if (!membership) {
    await supabase.auth.signOut();
    return Response.json({ error: "This account does not have admin access." }, { status: 403 });
  }

  return Response.json({ signedIn: true });
}
