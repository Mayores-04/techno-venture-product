"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PackagePlus, Pencil, Search, SlidersHorizontal, Trash2, X } from "lucide-react";

import { formatMoney, type Product } from "@/src/lib/products";

type ProductTableProps = {
  products: Product[];
  mode: "products" | "inventory";
};

type StockFilter = "all" | "available" | "low" | "out";

function getStockLabel(stock: number) {
  if (stock === 0) return "Out of stock";
  if (stock <= 5) return "Low stock";
  return "In stock";
}

export default function ProductTable({ products, mode }: ProductTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const isInventory = mode === "inventory";

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return products.filter((product) => {
      const matchesQuery =
        !normalizedQuery ||
        [product.name, product.category, product.brand, product.barcode]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(normalizedQuery));

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "available" && product.stock > 5) ||
        (stockFilter === "low" && product.stock > 0 && product.stock <= 5) ||
        (stockFilter === "out" && product.stock === 0);

      return matchesQuery && matchesStock;
    });
  }, [products, query, stockFilter]);

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    setActionError("");
    setActionMessage("");

    const payload =
      isInventory && editingProduct
        ? { stock: Number(formData.get("stock")) }
        : {
            name: String(formData.get("name") ?? ""),
            barcode: String(formData.get("barcode") ?? ""),
            price: Number(formData.get("price")),
            stock: Number(formData.get("stock")),
            category: String(formData.get("category") ?? ""),
            brand: String(formData.get("brand") ?? ""),
            description: String(formData.get("description") ?? ""),
            unit: String(formData.get("unit") ?? ""),
            size: String(formData.get("size") ?? ""),
          };

    try {
      const response = await fetch(
        isCreating ? "/api/admin/products" : `/api/admin/products/${editingProduct?.id}`,
        {
          method: isCreating ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setActionError(result.error ?? "Could not save product changes.");
        return;
      }

      setEditingProduct(null);
      setIsCreating(false);
      setActionMessage(isCreating ? "Product added to the shared catalog." : "Changes saved to the shared catalog.");
      router.refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not save product changes.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Remove ${product.name} from the catalog? Its past sale records will be kept.`)) {
      return;
    }

    setActionError("");
    setActionMessage("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        setActionError(result.error ?? "Could not remove product.");
        return;
      }
      setActionMessage(`${product.name} removed from the catalog.`);
      router.refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not remove product.");
    }
  }

  return (
    <section className="admin-panel admin-table-panel" aria-label={isInventory ? "Inventory list" : "Product list"}>
      <div className="admin-table-toolbar">
        <div>
          <h2>{isInventory ? "Stock levels" : "All products"}</h2>
          <p>Showing {filteredProducts.length} of {products.length} items</p>
        </div>
        <div className="admin-table-controls">
          {!isInventory && (
            <button
              type="button"
              className="admin-add-product"
              onClick={() => {
                setActionError("");
                setIsCreating(true);
              }}
            >
              <PackagePlus size={16} /> Add product
            </button>
          )}
          <label className="admin-search">
            <Search size={17} aria-hidden="true" />
            <span className="admin-visually-hidden">Search products</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products..."
            />
            {query && (
              <button
                className="admin-search-clear"
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </label>
          <label className="admin-filter">
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span className="admin-visually-hidden">Filter by stock status</span>
            <select
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value as StockFilter)}
            >
              <option value="all">All stock</option>
              <option value="available">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
          </label>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Product</th>
                {isInventory ? (
                  <th scope="col">Barcode</th>
                ) : (
                  <>
                    <th scope="col">Category</th>
                    <th scope="col">Price</th>
                  </>
                )}
                <th scope="col">{isInventory ? "Quantity" : "Stock"}</th>
                <th scope="col">Status</th>
                <th scope="col"><span className="admin-visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const status = getStockLabel(product.stock);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <span className="admin-product-icon"><span>{product.name.slice(0, 1)}</span></span>
                        <span className="admin-product-copy">
                          <strong>{product.name}</strong>
                          <small>{product.brand ?? "Brand not specified"}</small>
                        </span>
                      </div>
                    </td>
                    {isInventory ? (
                      <td className="admin-code">{product.barcode}</td>
                    ) : (
                      <>
                        <td>{product.category ?? "Uncategorized"}</td>
                        <td className="admin-price">{formatMoney(product.price)}</td>
                      </>
                    )}
                    <td>
                      <span className={product.stock <= 5 ? "admin-stock-value is-low" : "admin-stock-value"}>
                        {product.stock} <span>units</span>
                      </span>
                    </td>
                    <td>
                      <span
                        className={`admin-stock-badge ${
                          product.stock === 0
                            ? "is-out"
                            : product.stock <= 5
                              ? "is-low"
                              : "is-in"
                        }`}
                      >
                        <span className="admin-stock-badge-dot" />
                        {status}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-row-action"
                          aria-label={isInventory ? `Adjust ${product.name} stock` : `Edit ${product.name}`}
                          onClick={() => {
                            setActionError("");
                            setEditingProduct(product);
                          }}
                        >
                          <Pencil size={15} />
                        </button>
                        {!isInventory && (
                          <button
                            type="button"
                            className="admin-row-action is-danger"
                            aria-label={`Remove ${product.name}`}
                            onClick={() => void deleteProduct(product)}
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-table-empty" role="status">
          <Search size={22} />
          <strong>No products match these filters</strong>
          <p>Try a different search or stock status.</p>
          <button
            type="button"
            className="admin-clear-filters"
            onClick={() => {
              setQuery("");
              setStockFilter("all");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {actionError && <p className="admin-action-feedback is-error" role="alert">{actionError}</p>}
      {actionMessage && <p className="admin-action-feedback" role="status">{actionMessage}</p>}

      {(editingProduct || isCreating) && (
        <div
          className="admin-product-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setEditingProduct(null);
              setIsCreating(false);
            }
          }}
        >
          <section
            className="admin-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-modal-title"
          >
            <div className="admin-product-modal-heading">
              <div>
                <span className="admin-section-kicker">{isInventory ? "INVENTORY UPDATE" : isCreating ? "NEW CATALOG ITEM" : "PRODUCT DETAILS"}</span>
                <h2 id="admin-product-modal-title">
                  {isInventory ? `Adjust ${editingProduct?.name ?? "stock"}` : isCreating ? "Add product" : "Edit product"}
                </h2>
              </div>
              <button
                type="button"
                className="admin-row-action"
                aria-label="Close dialog"
                disabled={saving}
                onClick={() => {
                  setEditingProduct(null);
                  setIsCreating(false);
                }}
              >
                <X size={17} />
              </button>
            </div>
            <form className="admin-product-form" onSubmit={saveProduct}>
              {isInventory ? (
                <label>
                  Available quantity
                  <input name="stock" type="number" min="0" max="1000000" step="1" defaultValue={editingProduct?.stock ?? 0} required />
                  <small>Use a whole number. Checkout will use this updated quantity immediately.</small>
                </label>
              ) : (
                <>
                  <div className="admin-product-form-grid">
                    <label>
                      Product name
                      <input name="name" maxLength={160} defaultValue={editingProduct?.name ?? ""} required />
                    </label>
                    <label>
                      Barcode
                      <input name="barcode" maxLength={128} defaultValue={editingProduct?.barcode ?? ""} required />
                    </label>
                    <label>
                      Price (PHP)
                      <input name="price" type="number" min="0" max="1000000000" step="0.01" defaultValue={editingProduct?.price ?? ""} required />
                    </label>
                    <label>
                      Stock quantity
                      <input name="stock" type="number" min="0" max="1000000" step="1" defaultValue={editingProduct?.stock ?? 0} required />
                    </label>
                    <label>
                      Category
                      <input name="category" maxLength={80} defaultValue={editingProduct?.category ?? ""} />
                    </label>
                    <label>
                      Brand
                      <input name="brand" maxLength={100} defaultValue={editingProduct?.brand ?? ""} />
                    </label>
                    <label>
                      Size
                      <input name="size" maxLength={60} defaultValue={editingProduct?.size ?? ""} />
                    </label>
                    <label>
                      Unit
                      <input name="unit" maxLength={40} defaultValue={editingProduct?.unit ?? ""} />
                    </label>
                  </div>
                  <label>
                    Description
                    <textarea name="description" rows={3} maxLength={1000} defaultValue={editingProduct?.description ?? ""} />
                  </label>
                </>
              )}
              {actionError && <p className="admin-login-error" role="alert">{actionError}</p>}
              <div className="admin-product-form-actions">
                <button
                  type="button"
                  className="admin-secondary-link"
                  disabled={saving}
                  onClick={() => {
                    setEditingProduct(null);
                    setIsCreating(false);
                    setActionError("");
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-primary-link" disabled={saving}>
                  {saving ? "Saving..." : isInventory ? "Save stock" : isCreating ? "Add product" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
