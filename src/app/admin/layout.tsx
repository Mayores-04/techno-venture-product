import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import AdminNavigation from "@/src/components/admin/AdminNavigation";
import { requireAdminClient } from "@/src/lib/supabase/admin";
import { isSupabaseConfigured } from "@/src/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    default: "Admin | Mini Mart",
    template: "%s | Mini Mart Admin",
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (!isSupabaseConfigured()) {
    redirect("/setup");
  }

  return (
    <Suspense fallback={<div className="admin-loading" role="status">Loading store workspace…</div>}>
      <ProtectedAdminLayout>{children}</ProtectedAdminLayout>
    </Suspense>
  );
}

async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdminClient();
  return <AdminNavigation>{children}</AdminNavigation>;
}
