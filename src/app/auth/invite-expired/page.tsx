import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Invitation link expired | Mini Mart",
};

export default function InviteExpiredPage() {
  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-eyebrow"><span /> MINI MART ADMIN</div>
        <h1>Invitation link expired</h1>
        <p>
          This sign-in link is invalid or has already been used. Ask the store
          owner to send a fresh invitation or password-recovery link, then open
          it while the Mini Mart app is available.
        </p>
        <Link className="admin-login-submit admin-invite-submit" href="/login">
          Go to admin sign in
        </Link>
        <Link className="admin-login-back" href="/">Return to customer checkout</Link>
      </section>
    </main>
  );
}
