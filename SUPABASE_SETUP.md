# Supabase setup

The customer checkout and admin workspace share Supabase tables for the product catalog, inventory, and checkout records.

1. Create a Supabase project.
2. Ensure `.env` (or `.env.local`) sets `PROJECT_URL` and `PUBLISHABLE_KEY` from the project's API settings. These are server-side settings; do not put a service-role key in the app.
3. Run [`supabase/migrations/20261206000000_store_schema.sql`](./supabase/migrations/20261206000000_store_schema.sql) in the Supabase SQL Editor. It creates the tables and row-level security policies, and seeds starter products without overwriting existing barcode rows.
4. Run [`supabase/migrations/20261206182100_demo_payment_modes.sql`](./supabase/migrations/20261206182100_demo_payment_modes.sql) after the store schema migration. It enables the simulated GCash QR and tap-card methods.
5. Run [`supabase/migrations/20261206192100_mark_demo_payments_as_paid.sql`](./supabase/migrations/20261206192100_mark_demo_payments_as_paid.sql) after the demo payment modes migration.
6. Run [`supabase/migrations/20261206235000_sample_retail_catalog_and_transactions.sql`](./supabase/migrations/20261206235000_sample_retail_catalog_and_transactions.sql) to add more grocery products and clearly marked sample receipts. Sample receipts are excluded from live sales totals.
7. In Supabase Authentication, create an administrator user with email and password. Copy the user's UUID and add that user to the admin allow-list in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('YOUR_AUTH_USER_UUID');
   ```

8. Restart the app and sign in at `/login`. Customers can use `/` without an account.

For invitations, use Supabase Authentication → Users → Send invitation. Keep the Supabase Auth **Site URL** set to the URL where the app is running (for local development, `http://localhost:3000`). The app establishes the admin session from the returned auth tokens and asks the administrator to choose a password. To reset an existing admin password, send a password-recovery email from the user's Supabase Auth details; the same flow returns the administrator to password setup.

Admin users can add, edit, and remove products, and adjust stock. Customer checkout offers a simulated GCash QR and tap-card flow. These demo methods always simulate approval, save an itemized transaction marked `demo`, and atomically reduce stock, but they do not charge a card, transfer money, or verify a real payment. The QR graphic is intentionally not scannable.

Real payments are not enabled. Before connecting PayMongo or another provider, add server-side payment creation and verified payment webhooks, and only then record transactions as paid.

When Supabase isn't configured, `/setup` explains the required setup; checkout reports database errors rather than showing a successful demo receipt.
