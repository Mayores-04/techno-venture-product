"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function AuthSessionHandler() {
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current || !window.location.hash) return;

    const params = new URLSearchParams(window.location.hash.slice(1));
    const type = params.get("type");
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const hasAuthError = params.has("error") || params.has("error_code");

    if (!hasAuthError && type !== "invite" && type !== "recovery") return;

    handled.current = true;
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${window.location.search}`,
    );

    if (hasAuthError || !accessToken || !refreshToken) {
      router.replace("/auth/invite-expired");
      return;
    }

    async function acceptInvitation() {
      try {
        const response = await fetch("/api/auth/establish-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, accessToken, refreshToken }),
        });

        if (!response.ok) {
          router.replace("/auth/invite-expired");
          return;
        }

        router.replace("/admin/set-password");
        router.refresh();
      } catch {
        router.replace("/auth/invite-expired");
      }
    }

    void acceptInvitation();
  }, [router]);

  return null;
}
