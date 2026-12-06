import Link from "next/link";

export default function SetupPage() {
  return (
    <main className="admin-setup-page">
      <section className="admin-setup-card">
        <div className="admin-eyebrow"><span /> ONE-TIME SETUP</div>
        <h1>Connect your store database</h1>
        <p>
          Admin and customer checkout share Supabase for products, stock, and
          transactions. Add your project keys and apply the database migration
          to enable the connected store.
        </p>
        <ol>
          <li>Create a Supabase project and copy its project URL and publishable/anon key.</li>
          <li>Copy <code>.env.example</code> to <code>.env.local</code> and fill in those two values.</li>
          <li>Run the SQL in <code>supabase/migrations/20261206000000_store_schema.sql</code> in the Supabase SQL Editor.</li>
          <li>Create an admin user in Supabase Authentication, then insert their user ID into <code>public.admin_users</code> using the SQL Editor.</li>
          <li>Restart the development server and sign in from the admin link.</li>
        </ol>
        <pre><code>insert into public.admin_users (user_id){"\n"}values (&apos;YOUR_AUTH_USER_UUID&apos;);</code></pre>
        <p className="admin-setup-warning">
          Never put a Supabase service-role key in a <code>NEXT_PUBLIC_*</code>{" "}
          variable or in browser code.
        </p>
        <Link className="admin-primary-link" href="/">Return to checkout</Link>
      </section>
    </main>
  );
}
