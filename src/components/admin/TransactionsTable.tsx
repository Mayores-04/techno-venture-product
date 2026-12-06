"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

import { formatMoney } from "@/src/lib/products";
import { getPaymentMethodLabel } from "@/src/lib/payments";
import type { Database } from "@/src/types/database";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type TransactionItem = Database["public"]["Tables"]["transaction_items"]["Row"];

type Props = {
  transactions: Transaction[];
  items: TransactionItem[];
};

function formatTransactionDate(value: string) {
  return new Date(value).toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function TransactionsTable({ transactions, items }: Props) {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const itemsByTransaction = useMemo(() => {
    const grouped = new Map<string, TransactionItem[]>();

    for (const item of items) {
      const saleItems = grouped.get(item.transaction_id) ?? [];
      saleItems.push(item);
      grouped.set(item.transaction_id, saleItems);
    }

    return grouped;
  }, [items]);
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const selectedItems = selectedTransaction
    ? itemsByTransaction.get(selectedTransaction.id) ?? []
    : [];
  const selectedItemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!selectedTransaction) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedTransaction(null);
        window.requestAnimationFrame(() => returnFocusRef.current?.focus());
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = drawerRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTransaction]);

  function openTransaction(transaction: Transaction, row: HTMLTableRowElement) {
    returnFocusRef.current =
      row.querySelector<HTMLButtonElement>(".admin-transaction-row-trigger") ?? row;
    setSelectedTransaction(transaction);
  }

  function closeTransaction() {
    setSelectedTransaction(null);
    window.requestAnimationFrame(() => returnFocusRef.current?.focus());
  }

  return (
    <>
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
              const saleItems = itemsByTransaction.get(transaction.id) ?? [];
              const itemCount = saleItems.reduce((sum, item) => sum + item.quantity, 0);

              return (
                <tr
                  key={transaction.id}
                  className="admin-transaction-row"
                  onClick={(event) => openTransaction(transaction, event.currentTarget)}
                >
                  <td className="admin-code">
                    <button
                      type="button"
                      className="admin-transaction-row-trigger"
                      aria-haspopup="dialog"
                      aria-label={`View details for receipt ${transaction.receipt_number}`}
                    >
                      {transaction.receipt_number}
                    </button>
                    {transaction.is_sample && <span className="admin-sample-badge">Sample</span>}
                  </td>
                  <td>{formatTransactionDate(transaction.created_at)}</td>
                  <td>
                    <span className="admin-transaction-item-summary">
                      <strong>
                        {saleItems.length} {saleItems.length === 1 ? "item line" : "item lines"} ·{" "}
                        {itemCount} {itemCount === 1 ? "unit" : "units"}
                      </strong>
                      <small>Click row to view details</small>
                    </span>
                  </td>
                  <td className="admin-price">{formatMoney(Number(transaction.total))}</td>
                  <td>
                    <span className="admin-stock-badge is-in">
                      <span className="admin-stock-badge-dot" />
                      Paid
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

      {selectedTransaction &&
        createPortal(
          <div
            className="admin-transaction-drawer-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeTransaction();
            }}
          >
            <aside
              ref={drawerRef}
              className="admin-transaction-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-transaction-drawer-title"
            >
              <header className="admin-transaction-drawer-header">
                <div>
                  <span className="admin-transaction-drawer-eyebrow">TRANSACTION DETAILS</span>
                  <h2 id="admin-transaction-drawer-title">
                    {selectedTransaction.receipt_number}
                  </h2>
                  {selectedTransaction.is_sample && <span className="admin-sample-badge is-prominent">Sample data · excluded from sales totals</span>}
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="admin-transaction-drawer-close"
                  aria-label="Close transaction details"
                  onClick={closeTransaction}
                >
                  <X size={19} />
                </button>
              </header>

              <div className="admin-transaction-drawer-content">
                <div className="admin-transaction-detail-meta">
                  <div className="admin-transaction-detail-card">
                    <small>Date and time</small>
                    <span>{formatTransactionDate(selectedTransaction.created_at)}</span>
                  </div>
                  <div className="admin-transaction-detail-card">
                    <small>Payment method</small>
                    <span>{getPaymentMethodLabel(selectedTransaction.payment_method)}</span>
                  </div>
                </div>

                <section className="admin-transaction-detail-items-section">
                  <div className="admin-transaction-detail-items-heading">
                    <h3>Items purchased</h3>
                    <span>
                      {selectedItems.length} lines · {selectedItemCount} units
                    </span>
                  </div>
                  {selectedItems.length > 0 ? (
                    <ul className="admin-transaction-detail-list" aria-label="Purchased items">
                      {selectedItems.map((item) => (
                        <li className="admin-transaction-detail-item" key={item.id}>
                          <div className="admin-transaction-detail-item-copy">
                            <strong>{item.product_name}</strong>
                            <small>
                              {item.quantity} × {formatMoney(Number(item.unit_price))}
                            </small>
                          </div>
                          <strong className="admin-transaction-detail-item-total">
                            {formatMoney(Number(item.subtotal))}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="admin-transaction-detail-list-empty">
                      No item details were recorded for this transaction.
                    </p>
                  )}
                </section>

                <section className="admin-transaction-detail-footer" aria-label="Payment summary">
                  <span className="admin-stock-badge is-in">
                    <span className="admin-stock-badge-dot" />
                    {selectedTransaction.payment_status === "paid" ? "Paid" : selectedTransaction.payment_status}
                  </span>
                  {selectedTransaction.payment_method === "cash" && (
                    <div className="admin-transaction-cash-summary">
                      <span>
                        Cash received
                        <strong>{formatMoney(Number(selectedTransaction.cash_received))}</strong>
                      </span>
                      <span>
                        Change due
                        <strong>{formatMoney(Number(selectedTransaction.change_due))}</strong>
                      </span>
                    </div>
                  )}
                  <div className="admin-transaction-detail-total">
                    <span>Total paid</span>
                    <strong>{formatMoney(Number(selectedTransaction.total))}</strong>
                  </div>
                </section>
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
