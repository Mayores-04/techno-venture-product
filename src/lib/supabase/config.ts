export function getSupabaseConfig() {
  const url = process.env.PROJECT_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase is not configured. Set PROJECT_URL and PUBLISHABLE_KEY.",
    );
  }

  return { url, key };
}

export function isSupabaseConfigured() {
  return Boolean(
    (process.env.PROJECT_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      (process.env.PUBLISHABLE_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
        process.env.SUPABASE_PUBLISHABLE_KEY),
  );
}
