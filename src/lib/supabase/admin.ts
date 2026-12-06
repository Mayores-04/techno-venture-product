import { redirect } from "next/navigation";

import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/src/lib/supabase/server";

export async function getAdminClient() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { supabase, user: null, error: "Authentication required." as const };
  }

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError) {
    console.error("Could not verify admin membership.", membershipError);
    return { supabase, user: null, error: "Could not verify admin access." as const };
  }

  if (!membership) {
    return { supabase, user: null, error: "Admin access required." as const };
  }

  return { supabase, user, error: null };
}

export async function requireAdminClient() {
  if (!isSupabaseConfigured()) {
    redirect("/setup");
  }

  const { supabase, user, error } = await getAdminClient();

  if (!user) {
    redirect(error === "Could not verify admin access." ? "/setup" : "/login");
  }

  return supabase;
}
