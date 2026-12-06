import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

import { getSupabaseConfig, isSupabaseConfigured } from "@/src/lib/supabase/config";
import type { Database } from "@/src/types/database";

export { isSupabaseConfigured };

export async function createSupabaseServerClient() {
  await io();
  const cookieStore = await cookies();
  const { url, key } = getSupabaseConfig();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch (error) {
          console.warn(
            "Could not update Supabase auth cookies in this server component; proxy.ts handles session refresh.",
            error,
          );
        }
      },
    },
  });
}
