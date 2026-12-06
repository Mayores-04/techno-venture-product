import type { Metadata } from "next";
import { Boxes, Package, Tags } from "lucide-react";
import { Suspense } from "react";

import ProductTable from "@/src/components/admin/ProductTable";
import { formatMoney } from "@/src/lib/products";
import { requireAdminClient } from "@/src/lib/supabase/admin";
import { getStoreProducts } from "@/src/lib/store";

export const metadata: Metadata = {
  title: "Products",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="admin-content-loading" role="status">Loading products…</div>}>
      <ProductsContent />
    </Suspense>
  );
}

async function ProductsContent() {
  const supabase = await requireAdminClient();
  const products = await getStoreProducts({ includeInactive: true }, supabase);
  const categories = new Set(products.map((product) => product.category).filter(Boolean));
  const catalogValue = products.reduce((sum, product) => sum + product.price * product.stock, 0);

  return (
    <div className="admin-page">
      <section className="admin-page-heading">
        <div>
          <div className="admin-eyebrow"><span /> CATALOG MANAGEMENT</div>
          <h1>Products</h1>
          <p>Browse the products available to customers at checkout.</p>
        </div>
        <span className="admin-data-tag"><Package size={15} /> Shared catalog</span>
      </section>

      <section className="admin-mini-stats" aria-label="Product summary">
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-mint"><Package size={17} /></span><span><small>Total products</small><strong>{products.length}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-violet"><Tags size={17} /></span><span><small>Categories</small><strong>{categories.size}</strong></span></div>
        <div className="admin-mini-stat"><span className="admin-mini-stat-icon is-blue"><Boxes size={17} /></span><span><small>Retail stock value</small><strong>{formatMoney(catalogValue)}</strong></span></div>
      </section>

      <ProductTable products={products} mode="products" />
      <p className="admin-data-disclaimer">Product changes are saved to the shared catalog and appear in customer checkout.</p>
    </div>
  );
}
