"use client";

import { useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  CircleAlert,
  CircleCheck,
  CreditCard,
  Delete,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Wallet,
  X,
} from "lucide-react";

import type { CartItem } from "@/src/lib/products";
import { formatMoney } from "@/src/lib/products";

type Props = {
  items: CartItem[];
  onQuantityChange: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
  onCheckout: () => void;
  budget: string;
  onBudgetChange: (value: string) => void;
  disabled?: boolean;
};

export default function Cart({
  items,
  onQuantityChange,
  onRemove,
  onClear,
  onCheckout,
  budget,
  onBudgetChange,
  disabled = false,
}: Props) {
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState("");
  const [budgetError, setBudgetError] = useState("");
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  function confirmClearCart() {
    onClear();
    setClearDialogOpen(false);
  }
  const parsedBudget = budget.trim() ? Number(budget) : Number.NaN;
  const normalizedBudget = Math.round(parsedBudget * 100) / 100;
  const budgetTotal = Math.round(total * 100) / 100;
  const budgetLimit =
    Number.isFinite(normalizedBudget) && normalizedBudget > 0
      ? normalizedBudget
      : null;
  const budgetUsed = budgetLimit
    ? Math.min((budgetTotal / budgetLimit) * 100, 100)
    : 0;
  const budgetState =
    budgetLimit && budgetTotal > budgetLimit
      ? "over"
      : budgetLimit && budgetTotal === budgetLimit
        ? "reached"
        : budgetLimit && budgetUsed >= 80
          ? "warning"
          : "within";
  const budgetSummary =
    budgetState === "over"
      ? `Over by ${formatMoney(budgetTotal - (budgetLimit ?? 0))}`
      : budgetState === "reached"
        ? "At your limit"
        : budgetState === "warning"
          ? `${formatMoney((budgetLimit ?? 0) - budgetTotal)} left · Near limit`
          : budgetLimit !== null
            ? `${formatMoney(budgetLimit - budgetTotal)} left`
            : "";

  function openBudgetDialog() {
    setBudgetDraft(budget);
    setBudgetError("");
    setBudgetDialogOpen(true);
  }

  function closeBudgetDialog() {
    setBudgetDialogOpen(false);
    setBudgetError("");
  }

  function normalizeBudgetDraft(value: string) {
    if (!value) return "";

    const [whole, fractional] = value.split(".");
    const normalizedWhole = whole.replace(/^0+(?=\d)/, "") || "0";

    return fractional === undefined
      ? normalizedWhole
      : `${normalizedWhole}.${fractional}`;
  }

  function updateBudgetDraft(value: string) {
    if (!/^\d*(?:\.\d{0,2})?$/.test(value)) return;

    setBudgetDraft(normalizeBudgetDraft(value));
    setBudgetError("");
  }

  function appendBudgetKey(key: string) {
    setBudgetDraft((current) => {
      const [, fractional = ""] = current.split(".");

      if ((key === "." && current.includes(".")) || (key !== "." && fractional.length >= 2)) {
        return current;
      }

      return normalizeBudgetDraft(`${current}${key}`);
    });
    setBudgetError("");
  }

  function deleteBudgetDigit() {
    setBudgetDraft((current) => normalizeBudgetDraft(current.slice(0, -1)));
    setBudgetError("");
  }

  function saveBudget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const enteredBudget = Number(budgetDraft);
    const roundedBudget = Math.round(enteredBudget * 100) / 100;

    if (
      !budgetDraft.trim() ||
      !Number.isFinite(roundedBudget) ||
      roundedBudget <= 0
    ) {
      setBudgetError("Enter a budget greater than ₱0.");
      return;
    }

    onBudgetChange(String(roundedBudget));
    closeBudgetDialog();
  }

  function removeBudget() {
    onBudgetChange("");
    closeBudgetDialog();
  }

  return (
    <section className="cart-panel">
      <div className="cart-heading">
        <div>
          <h2>Your Items</h2>
          <p>Review and adjust your products.</p>
        </div>

        <div className="cart-heading-actions">
          <span className="item-count">{itemCount} items</span>
          {items.length > 0 && (
            <button
              type="button"
              className="text-button clear-button"
              disabled={disabled}
              aria-haspopup="dialog"
              aria-expanded={clearDialogOpen}
              onClick={() => setClearDialogOpen(true)}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-cart">
          <ShoppingCart size={46} strokeWidth={1.5} />
          <h3>Your cart is empty</h3>
          <p>Scan a barcode or add a product from the catalog.</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <article key={item.id} className="cart-item">
                <div className="product-icon">
                  <Package size={25} />
                </div>

                <div className="product-details">
                  <h3>{item.name}</h3>
                  <p>{formatMoney(item.price)} each</p>

                  <div className="quantity-controls">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      disabled={disabled}
                      onClick={() =>
                        onQuantityChange(item.id, item.quantity - 1)
                      }
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={disabled || item.quantity >= item.stock}
                      onClick={() =>
                        onQuantityChange(item.id, item.quantity + 1)
                      }
                    >
                      <Plus size={15} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      className="remove-button"
                      disabled={disabled}
                      onClick={() => onRemove(item.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <strong className="item-subtotal">
                  {formatMoney(item.price * item.quantity)}
                </strong>
              </article>
            ))}
          </div>

        </>
      )}

      <div className="cart-summary">
        <div className="budget-control-row">
          <button
            type="button"
            className="budget-trigger"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={budgetDialogOpen}
            onClick={openBudgetDialog}
          >
            <Wallet size={17} />
            {budgetLimit === null ? "Set a budget" : `Budget: ${formatMoney(budgetLimit)}`}
          </button>

          {budgetLimit !== null && (
            <span
              className={`budget-inline-status budget-inline-status--${budgetState}`}
              role={budgetState === "over" ? "alert" : "status"}
              aria-live="polite"
            >
              {budgetState === "warning" || budgetState === "reached" || budgetState === "over" ? (
                <CircleAlert size={15} />
              ) : (
                <CircleCheck size={15} />
              )}
              {budgetSummary}
            </span>
          )}
        </div>

        <div className="cart-summary-footer">
          <div className="total-line">
            <span>Total Amount</span>
            <strong>{formatMoney(total)}</strong>
          </div>

          <button
            type="button"
            className="primary-button checkout-button"
            disabled={items.length === 0 || disabled}
            onClick={onCheckout}
          >
            <CreditCard size={17} />
            Choose Payment Method
          </button>
        </div>
      </div>

      {budgetDialogOpen &&
        createPortal(
          <div
            className="modal-backdrop budget-modal-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeBudgetDialog();
            }}
          >
            <section
              className="payment-dialog budget-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="budget-dialog-title"
              tabIndex={-1}
              onKeyDown={(event) => {
                if (event.key === "Escape") closeBudgetDialog();
              }}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id="budget-dialog-title">Set your budget</h2>
                  <p>Get a heads-up when your cart reaches 80% of your limit.</p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close budget dialog"
                  onClick={closeBudgetDialog}
                >
                  <X size={20} />
                </button>
              </div>

              <form className="budget-form" noValidate onSubmit={saveBudget}>
                <label className="budget-input-label" htmlFor="shopping-budget">
                  Spending limit
                </label>
                <div className="budget-input-wrap">
                  <span aria-hidden="true">₱</span>
                  <input
                    id="shopping-budget"
                    type="text"
                    inputMode="none"
                    autoComplete="off"
                    placeholder="e.g. 1000"
                    value={budgetDraft}
                    aria-describedby={budgetError ? "budget-error" : "budget-help"}
                    onChange={(event) => {
                      updateBudgetDraft(event.target.value);
                    }}
                  />
                  <button
                    type="button"
                    className="budget-input-clear"
                    aria-label="Clear spending limit"
                    disabled={!budgetDraft}
                    onClick={() => updateBudgetDraft("")}
                  >
                    Clear
                  </button>
                </div>
                <div className="budget-keypad" role="group" aria-label="Budget number keypad">
                  {["7", "8", "9", "4", "5", "6", "1", "2", "3"].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      className="budget-key"
                      aria-label={`Add digit ${digit}`}
                      onClick={() => appendBudgetKey(digit)}
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="budget-key budget-key--utility"
                    aria-label="Add decimal point"
                    onClick={() => appendBudgetKey(".")}
                  >
                    .
                  </button>
                  <button
                    type="button"
                    className="budget-key"
                    aria-label="Add digit 0"
                    onClick={() => appendBudgetKey("0")}
                  >
                    0
                  </button>
                  <button
                    type="button"
                    className="budget-key budget-key--utility"
                    aria-label="Delete last digit"
                    disabled={!budgetDraft}
                    onClick={deleteBudgetDigit}
                  >
                    <Delete size={19} />
                  </button>
                </div>
                {budgetError ? (
                  <p id="budget-error" className="budget-form-error" role="alert">
                    {budgetError}
                  </p>
                ) : (
                  <p id="budget-help" className="budget-form-help">
                    Tap the keypad below to enter your limit. Your cart total still updates without a budget.
                  </p>
                )}

                <div className="budget-modal-actions">
                  {budgetLimit !== null && (
                    <button
                      type="button"
                      className="text-button budget-remove-button"
                      onClick={removeBudget}
                    >
                      Remove budget
                    </button>
                  )}
                  <div className="budget-modal-action-group">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={closeBudgetDialog}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="primary-button">
                      Save budget
                    </button>
                  </div>
                </div>
              </form>
            </section>
          </div>,
          document.body,
        )}

      {clearDialogOpen &&
        createPortal(
          <div
            className="modal-backdrop clear-cart-modal-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setClearDialogOpen(false);
              }
            }}
          >
            <section
              className="payment-dialog clear-cart-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="clear-cart-dialog-title"
              aria-describedby="clear-cart-dialog-description"
              tabIndex={-1}
              onKeyDown={(event) => {
                if (event.key === "Escape") setClearDialogOpen(false);
              }}
            >
              <div className="dialog-heading">
                <div>
                  <h2 id="clear-cart-dialog-title">Clear your cart?</h2>
                  <p id="clear-cart-dialog-description">
                    This will remove all {itemCount} {itemCount === 1 ? "item" : "items"} worth{" "}
                    {formatMoney(total)}. This action cannot be undone.
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Cancel clearing cart"
                  onClick={() => setClearDialogOpen(false)}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="clear-cart-dialog-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setClearDialogOpen(false)}
                >
                  Keep items
                </button>
                <button
                  type="button"
                  className="clear-cart-confirm-button"
                  onClick={confirmClearCart}
                >
                  <Trash2 size={16} />
                  Clear cart
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </section>
  );
}
