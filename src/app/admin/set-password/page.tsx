import type { Metadata } from "next";

import SetAdminPasswordForm from "@/src/components/admin/SetAdminPasswordForm";

export const metadata: Metadata = {
  title: "Set admin password",
};

export default function SetAdminPasswordPage() {
  return <SetAdminPasswordForm />;
}
