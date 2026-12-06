import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Package,
  ShoppingBasket,
  TriangleAlert,
} from "lucide-react";
import { Suspense } from "react";

import { formatMoney } from "@/src/lib/products";
import { getPaymentMethodLabel, isDemoPaymentMethod } from "@/src/lib/payments";
import { requireAdminClient } from "@/src/lib/supabase/admin";
import { getStoreProducts } from "@/src/lib/store";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="admin-content-loading" role="status">Loading store overview…</div>}>
      <AdminOverviewContent />
    </Suspense>
  );
}

async function AdminOverviewContent() {
  const supabase = await requireAdminClient();
  const [products, { data: transactions, error }] = await Promise.all([
    getStoreProducts({ includeInactive: true }, supabase),
    supabase
      .from("transactions")
      .select("id,total,created_at,payment_method,payment_status,is_sample")
      .order("created_at", { ascending: false }),
  ]);

  if (error) {
    throw new Error(`Could not load transaction summary: ${error.message}`);
  }

  const categories = new Set(products.map((product) => product.category).filter(Boolean));
  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
  const catalogValue = products.reduce((sum, product) => sum + product.price * product.stock, 0);
  const lowStockProducts = products.filter((product) => product.stock > 0 && product.stock <= 5);
  const outOfStockCount = products.filter((product) => product.stock === 0).length;
  const nonSampleTransactions = transactions.filter((transaction) => !transaction.is_sample);
  const sampleTransactionCount = transactions.length - nonSampleTransactions.length;
  const transactionCount = nonSampleTransactions.length;
  const demoTransactionCount = nonSampleTransactions.filter((transaction) => isDemoPaymentMethod(transaction.payment_method)).length;
  const salesTotal = nonSampleTransactions.reduce((sum, transaction) => sum + Number(transaction.total), 0);
  const latestRecordedTransaction = nonSampleTransactions[0];
  const metrics = [
    { label: "Catalog products", value: products.length.toString(), icon: Package, tone: "mint", note: "Shared with customer checkout" },
    { label: "Units on hand", value: totalUnits.toLocaleString("en-PH"), icon: Boxes, tone: "blue", note: "Across all products" },
    { label: "Recorded checkouts", value: transactionCount.toLocaleString("en-PH"), icon: ShoppingBasket, tone: "violet", note: `${formatMoney(salesTotal)} recorded · ${demoTransactionCount} simulated · ${sampleTransactionCount} sample` },
    { label: "Retail stock value", value: formatMoney(catalogValue), icon: CircleDollarSign, tone: "amber", note: `${categories.size} product categories` },
  ];

  return (
    <div className="admin-page">
      <section className="admin-welcome">
        <div>
          <div className="admin-eyebrow"><span /> STORE OVERVIEW</div>
          <h1>Good day, Admin</h1>
          <p>Here’s a live snapshot of your store and recent customer activity.</p>
        </div>
        <span className="admin-demo-pill">LIVE STORE DATA</span>
      </section>

      <section className="admin-metric-grid" aria-label="Store summary">
        {metrics.map(({ label, value, icon: Icon, tone, note }) => (
          <article className="admin-metric-card" key={label}>
            <div className={`admin-metric-icon is-${tone}`}><Icon size={19} /></div>
            <div className="admin-metric-copy">
              <span>{label}</span>
              <strong>{value}</strong>
              <small>{note}</small>
            </div>
          </article>
        ))}
      </section>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-health-panel">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-kicker">INVENTORY HEALTH</span>
              <h2>Stock at a glance</h2>
            </div>
            <Link className="admin-inline-link" href="/admin/inventory">
              View inventory <ArrowRight size={15} />
            </Link>
          </div>
          <div className="admin-health-summary">
            <div className="admin-health-number">
              <strong>{products.length - lowStockProducts.length - outOfStockCount}</strong>
              <span>products in healthy stock</span>
            </div>
            <div className="admin-health-bar" aria-hidden="true">
              <span style={{ width: `${products.length ? ((products.length - lowStockProducts.length - outOfStockCount) / products.length) * 100 : 0}%` }} />
            </div>
          </div>
          <div className="admin-health-list">
            <div>
              <span className="admin-health-dot is-healthy" />
              <span>In stock</span>
              <strong>{products.length - lowStockProducts.length - outOfStockCount}</strong>
            </div>
            <div>
              <span className="admin-health-dot is-warning" />
              <span>Low stock <small>(5 or fewer)</small></span>
              <strong>{lowStockProducts.length}</strong>
            </div>
            <div>
              <span className="admin-health-dot is-empty" />
              <span>Out of stock</span>
              <strong>{outOfStockCount}</strong>
            </div>
          </div>
          {lowStockProducts.length > 0 && (
            <div className="admin-alert-note">
              <TriangleAlert size={16} />
              <span>{lowStockProducts.map((product) => product.name).join(", ")} need a restock review.</span>
            </div>
          )}
        </section>

        <section className="admin-panel admin-activity-panel">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-kicker">PAYMENT ACTIVITY</span>
              <h2>Recent checkouts</h2>
            </div>
            <span className="admin-coming-soon"><span /> DEMO MODES</span>
          </div>
          {latestRecordedTransaction ? (
            <div className="admin-activity-empty">
              <span className="admin-activity-icon"><ClipboardList size={20} /></span>
              <div>
                <strong>{transactionCount} completed {transactionCount === 1 ? "checkout" : "checkouts"}</strong>
                <p>
                  Latest {getPaymentMethodLabel(latestRecordedTransaction.payment_method)} ·{" "}
                  {new Date(latestRecordedTransaction.created_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
            </div>
          ) : (
            <div className="admin-activity-empty">
              <span className="admin-activity-icon"><ClipboardList size={20} /></span>
              <div>
                <strong>No checkouts recorded yet</strong>
                <p>Demo payments update inventory but do not collect real money. {sampleTransactionCount > 0 ? "Sample receipts are listed in Transactions." : ""}</p>
              </div>
            </div>
          )}
          <Link className="admin-inline-link" href="/admin/transactions">
            Transaction details <ArrowRight size={15} />
          </Link>
        </section>
      </div>

      <section className="admin-quick-links" aria-labelledby="admin-quick-links-title">
        <div className="admin-section-heading">
          <div>
            <span className="admin-section-kicker">MANAGE YOUR STORE</span>
            <h2 id="admin-quick-links-title">Quick access</h2>
          </div>
        </div>
        <div className="admin-shortcut-grid">
          <Link className="admin-shortcut-card" href="/admin/products">
            <span className="admin-shortcut-icon is-mint"><Package size={19} /></span>
            <span><strong>Products</strong><small>Manage the shared catalog</small></span>
            <ArrowRight size={17} />
          </Link>
          <Link className="admin-shortcut-card" href="/admin/inventory">
            <span className="admin-shortcut-icon is-blue"><Boxes size={19} /></span>
            <span><strong>Inventory</strong><small>Review stock availability</small></span>
            <ArrowRight size={17} />
          </Link>
          <Link className="admin-shortcut-card" href="/admin/transactions">
            <span className="admin-shortcut-icon is-violet"><ClipboardList size={19} /></span>
            <span><strong>Transactions</strong><small>View transaction status</small></span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
