"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Store } from "lucide-react";

export default function SetAdminPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (password.length < 8) {
      setErrorMessage("Choose a password with at least 8 characters.");
      return;
    }

    if (password !== confirmation) {
      setErrorMessage("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setErrorMessage(result.error ?? "Could not set your password.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Could not set your password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <span className="admin-login-icon"><Store size={23} /></span>
        <div className="admin-eyebrow"><span /> MINI MART ADMIN</div>
        <h1>Set your password</h1>
        <p>Create a new password to finish signing in to your administrator account.</p>
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </label>
          {errorMessage && <p className="admin-login-error" role="alert">{errorMessage}</p>}
          <button type="submit" className="admin-login-submit" disabled={submitting}>
            <KeyRound size={16} />
            {submitting ? "Saving password..." : "Save password"}
          </button>
        </form>
        <Link className="admin-login-back" href="/login">Return to admin sign in</Link>
      </section>
    </main>
  );
}
