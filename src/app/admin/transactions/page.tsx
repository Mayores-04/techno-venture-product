import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  Database,
  ShoppingBag,
} from "lucide-react";
import { Suspense } from "react";

import { formatMoney } from "@/src/lib/products";
import { isDemoPaymentMethod } from "@/src/lib/payments";
import { requireAdminClient } from "@/src/lib/supabase/admin";
import type { Database as DatabaseSchema } from "@/src/types/database";
import TransactionsTable from "@/src/components/admin/TransactionsTable";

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

  const items: DatabaseSchema["public"]["Tables"]["transaction_items"]["Row"][] = [];
  if (transactions.length > 0) {
    const transactionIds = transactions.map((transaction) => transaction.id);
    const pageSize = 500;

    for (let offset = 0; ; offset += pageSize) {
      const { data: itemPage, error: itemsError } = await supabase
        .from("transaction_items")
        .select("*")
        .in("transaction_id", transactionIds)
        .order("transaction_id", { ascending: true })
        .order("product_name", { ascending: true })
        .order("id", { ascending: true })
        .range(offset, offset + pageSize - 1);

      if (itemsError) {
        throw new Error(`Could not load transaction details: ${itemsError.message}`);
      }

      const pageItems = itemPage ?? [];
      items.push(...pageItems);
      if (pageItems.length < pageSize) break;
    }
  }

  const nonSampleTransactions = transactions.filter((transaction) => !transaction.is_sample);
  const sampleTransactionCount = transactions.length - nonSampleTransactions.length;
  const salesTotal = nonSampleTransactions.reduce((sum, transaction) => sum + Number(transaction.total), 0);
  const demoTransactionCount = nonSampleTransactions.filter((transaction) => isDemoPaymentMethod(transaction.payment_method)).length;

  return (
    <div className="admin-page">
      <section className="admin-page-heading">
        <div>
          <div className="admin-eyebrow"><span /> SALES ACTIVITY</div>
          <h1>Transactions</h1>
          <p>Recent cash and simulated demo checkouts. Sample receipts are marked and excluded from recorded sales totals.</p>
        </div>
        <span className="admin-data-tag"><CreditCard size={15} /> Demo payment modes</span>
      </section>

      <section className="admin-mini-stats" aria-label="Sales summary">
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-violet"><ClipboardList size={17} /></span><span><small>Checkouts shown</small><strong>{nonSampleTransactions.length}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-mint"><CreditCard size={17} /></span><span><small>Sales shown</small><strong>{formatMoney(salesTotal)}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-blue"><Database size={17} /></span><span><small>Sample receipts</small><strong>{sampleTransactionCount}</strong></span></div>
      </section>

      {transactions.length > 0 ? (
        <section className="admin-panel admin-table-panel" aria-label="Transaction history">
          <div className="admin-table-toolbar">
            <div>
              <h2>Recent sales</h2>
              <p>Showing the latest {transactions.length} transactions · {demoTransactionCount} simulated checkouts · sample receipts excluded from totals</p>
            </div>
          </div>
          <TransactionsTable transactions={transactions} items={items} />
        </section>
      ) : (
        <section className="admin-panel admin-transactions-empty">
          <span className="admin-empty-icon"><ClipboardList size={26} /></span>
          <span className="admin-section-kicker">NO CHECKOUTS YET</span>
          <h2>Completed customer checkouts will appear here</h2>
          <p>Each completed checkout is marked paid and updates inventory. Demo payment modes simulate success and do not collect real money.</p>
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
