import type { Metadata } from "next";
import { Boxes, CircleAlert, CircleCheck, PackageX } from "lucide-react";
import { Suspense } from "react";

import ProductTable from "@/src/components/admin/ProductTable";
import { requireAdminClient } from "@/src/lib/supabase/admin";
import { getStoreProducts } from "@/src/lib/store";

export const metadata: Metadata = {
  title: "Inventory",
};

export default function InventoryPage() {
  return (
    <Suspense fallback={<div className="admin-content-loading" role="status">Loading inventory…</div>}>
      <InventoryContent />
    </Suspense>
  );
}

async function InventoryContent() {
  const supabase = await requireAdminClient();
  const products = await getStoreProducts({ includeInactive: true }, supabase);
  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
  const outOfStockCount = products.filter((product) => product.stock === 0).length;

  return (
    <div className="admin-page">
      <section className="admin-page-heading">
        <div>
          <div className="admin-eyebrow"><span /> STOCK CONTROL</div>
          <h1>Inventory</h1>
          <p>Keep an eye on available quantities across your catalog.</p>
        </div>
        <span className="admin-data-tag"><Boxes size={15} /> Shared stock</span>
      </section>

      <section className="admin-mini-stats" aria-label="Inventory summary">
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-blue"><Boxes size={17} /></span><span><small>Total units</small><strong>{totalUnits.toLocaleString("en-PH")}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-amber"><CircleAlert size={17} /></span><span><small>Low stock</small><strong>{lowStockCount}</strong></span></div>
        <div className="admin-mini-stat"><span className={`admin-mini-stat-icon ${outOfStockCount ? "is-red" : "is-mint"}`}>{outOfStockCount ? <PackageX size={17} /> : <CircleCheck size={17} />}</span><span><small>Out of stock</small><strong>{outOfStockCount}</strong></span></div>
      </section>

      <ProductTable products={products} mode="inventory" />
      <p className="admin-data-disclaimer">Stock updates are shared with customer checkout. Each completed sale reduces stock automatically.</p>
    </div>
  );
}
