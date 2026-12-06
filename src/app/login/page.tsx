import type { Metadata } from "next";
import AdminLoginForm from "@/src/components/admin/AdminLoginForm";
import { isSupabaseConfigured } from "@/src/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin sign in | Mini Mart",
};

export default function LoginPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="admin-setup-page">
        <section className="admin-setup-card">
          <h1>Database setup required</h1>
          <p>Connect your Supabase project before signing in to the admin workspace.</p>
          <a className="admin-primary-link" href="/setup">View setup steps</a>
        </section>
      </main>
    );
  }

  return <AdminLoginForm />;
}
