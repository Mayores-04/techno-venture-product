"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminSignOutButton() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");

  async function signOut() {
    setErrorMessage("");
    try {
      const response = await fetch("/api/auth/signout", { method: "POST" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setErrorMessage(result.error ?? "Could not sign out.");
        return;
      }
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  return (
    <div className="admin-signout-wrap">
      <button className="admin-signout-button" type="button" onClick={() => void signOut()}>
        <LogOut size={15} /> Sign out
      </button>
      {errorMessage && <p className="admin-signout-error" role="alert">{errorMessage}</p>}
    </div>
  );
}
