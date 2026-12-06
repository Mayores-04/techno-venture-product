import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, CreditCard, Database, ShoppingBag } from "lucide-react";
import { Suspense } from "react";

import { formatMoney } from "@/src/lib/products";
import { getPaymentMethodLabel } from "@/src/lib/payments";
import { requireAdminClient } from "@/src/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function TransactionsPage() {
  return (
    <Suspense fallback={<div className="admin-content-loading" role="status">Loading transactions…</div>}>
      <TransactionsContent />
    </Suspense>
  );
}

async function TransactionsContent() {
  const supabase = await requireAdminClient();
  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Could not load transaction history: ${error.message}`);
  }

  const { data: items, error: itemsError } =
    transactions.length > 0
      ? await supabase
          .from("transaction_items")
          .select("*")
          .in("transaction_id", transactions.map((transaction) => transaction.id))
      : { data: [], error: null };

  if (itemsError) {
    throw new Error(`Could not load transaction details: ${itemsError.message}`);
  }

  const salesTotal = transactions
    .filter((transaction) => transaction.payment_status === "paid")
    .reduce((sum, transaction) => sum + Number(transaction.total), 0);
  const demoTransactionCount = transactions.filter((transaction) => transaction.payment_status === "demo").length;

  return (
    <div className="admin-page">
      <section className="admin-page-heading">
        <div>
          <div className="admin-eyebrow"><span /> SALES ACTIVITY</div>
          <h1>Transactions</h1>
          <p>Confirmed and simulated payment activity from customer checkout.</p>
        </div>
        <span className="admin-data-tag"><CreditCard size={15} /> Demo payment modes</span>
      </section>

      <section className="admin-mini-stats" aria-label="Sales summary">
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-violet"><ClipboardList size={17} /></span><span><small>Recorded checkouts</small><strong>{transactions.length}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-mint"><CreditCard size={17} /></span><span><small>Confirmed payments</small><strong>{formatMoney(salesTotal)}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-blue"><Database size={17} /></span><span><small>Demo checkouts</small><strong>{demoTransactionCount}</strong></span></div>
      </section>

      {transactions.length > 0 ? (
        <section className="admin-panel admin-table-panel" aria-label="Transaction history">
          <div className="admin-table-toolbar">
            <div>
              <h2>Recent sales</h2>
              <p>Showing the latest {transactions.length} transactions</p>
            </div>
          </div>
          <div className="admin-table-scroll">
            <table className="admin-table admin-transactions-table">
              <thead>
                <tr>
                  <th scope="col">Receipt</th>
                  <th scope="col">Date and time</th>
                  <th scope="col">Items</th>
                  <th scope="col">Total</th>
                  <th scope="col">Payment</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => {
                  const saleItems = items.filter((item) => item.transaction_id === transaction.id);
                  const itemCount = saleItems.reduce((sum, item) => sum + item.quantity, 0);
                  return (
                    <tr key={transaction.id}>
                      <td className="admin-code">{transaction.receipt_number}</td>
                      <td>{new Date(transaction.created_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}</td>
                      <td>
                        <span className="admin-transaction-items">
                          {saleItems.map((item) => `${item.product_name} × ${item.quantity}`).join(", ")}
                          <small>{itemCount} {itemCount === 1 ? "unit" : "units"}</small>
                        </span>
                      </td>
                      <td className="admin-price">{formatMoney(Number(transaction.total))}</td>
                      <td>
                        <span className={`admin-stock-badge ${transaction.payment_status === "demo" ? "is-warning" : "is-in"}`}>
                          <span className="admin-stock-badge-dot" />
                          {transaction.payment_status === "demo" ? "Demo · Not charged" : "Paid"}
                        </span>
                        <span className="admin-transaction-method">
                          {getPaymentMethodLabel(transaction.payment_method)}
                          {transaction.payment_method === "cash" && (
                            <small>
                              Received {formatMoney(Number(transaction.cash_received))} · Change{" "}
                              {formatMoney(Number(transaction.change_due))}
                            </small>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="admin-panel admin-transactions-empty">
          <span className="admin-empty-icon"><ClipboardList size={26} /></span>
          <span className="admin-section-kicker">NO CHECKOUTS YET</span>
          <h2>Completed customer checkouts will appear here</h2>
          <p>Each checkout records its payment method and updates inventory. Simulated demo payments are clearly marked and are not real money collected.</p>
          <div className="admin-empty-detail-grid">
            <div><CreditCard size={17} /><span>Payment method recorded</span></div>
            <div><Database size={17} /><span>Saved to the shared store database</span></div>
          </div>
          <div className="admin-empty-actions">
            <Link className="admin-primary-link" href="/">Go to checkout <ArrowRight size={16} /></Link>
            <Link className="admin-secondary-link" href="/admin/products"><ShoppingBag size={16} /> View products</Link>
          </div>
        </section>
      )}
    </div>
  );
}
