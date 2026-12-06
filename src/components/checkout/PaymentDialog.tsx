"use client";

import { useState } from "react";
import { CreditCard, QrCode, Smartphone, X } from "lucide-react";

import { formatMoney } from "@/src/lib/products";
import type { DemoPaymentMethod } from "@/src/lib/payments";

type Props = {
  total: number;
  onSuccess: (paymentMethod: DemoPaymentMethod) => Promise<void>;
  onClose: () => void;
};

const qrSize = 21;

function isQrModuleOn(row: number, column: number) {
  const finderOrigins = [
    { row: 0, column: 0 },
    { row: 0, column: 14 },
    { row: 14, column: 0 },
  ];

  for (const origin of finderOrigins) {
    const finderRow = row - origin.row;
    const finderColumn = column - origin.column;

    if (finderRow >= 0 && finderRow < 7 && finderColumn >= 0 && finderColumn < 7) {
      return (
        finderRow === 0 ||
        finderRow === 6 ||
        finderColumn === 0 ||
        finderColumn === 6 ||
        (finderRow >= 2 && finderRow <= 4 && finderColumn >= 2 && finderColumn <= 4)
      );
    }
  }

  return (row * 11 + column * 17 + row * column) % 7 < 3;
}

function DemoQrGraphic() {
  const modules = Array.from({ length: qrSize * qrSize }, (_, index) => {
    const row = Math.floor(index / qrSize);
    const column = index % qrSize;

    return isQrModuleOn(row, column) ? (
      <rect
        key={`${row}-${column}`}
        x={column + 2}
        y={row + 2}
        width="1"
        height="1"
        fill="#101820"
      />
    ) : null;
  });

  return (
    <svg
      className="demo-qr-graphic"
      viewBox="0 0 25 25"
      role="img"
      aria-label="Decorative demo QR code. It is not scannable."
    >
      <rect width="25" height="25" rx="1" fill="#ffffff" />
      {modules}
    </svg>
  );
}

export default function PaymentDialog({ total, onSuccess, onClose }: Props) {
  const [paymentMethod, setPaymentMethod] = useState<DemoPaymentMethod>("gcash_qr_demo");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function simulatePayment() {
    if (processing) return;

    setProcessing(true);
    setError("");

    try {
      await onSuccess(paymentMethod);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Demo checkout failed. Please retry.");
      setProcessing(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <section
        className="payment-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
      >
        <div className="dialog-heading">
          <div>
            <h2 id="payment-title">CHOOSE PAYMENT</h2>
            <p>Select a demo checkout method.</p>
          </div>

          <button
            type="button"
            className="icon-button"
            aria-label="Close payment dialog"
            disabled={processing}
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>

        <div className="payment-amount">
          <div className="payment-icon">
            {paymentMethod === "gcash_qr_demo" ? <QrCode size={32} /> : <CreditCard size={32} />}
          </div>
          <p>Total amount</p>
          <strong>{formatMoney(total)}</strong>
        </div>

        <div className="payment-method-picker" role="group" aria-label="Demo payment method">
          <button
            type="button"
            className="payment-method-option"
            aria-pressed={paymentMethod === "gcash_qr_demo"}
            disabled={processing}
            onClick={() => {
              setPaymentMethod("gcash_qr_demo");
              setError("");
            }}
          >
            <QrCode size={20} />
            <span><strong>GCash QR</strong><small>Demo</small></span>
          </button>
          <button
            type="button"
            className="payment-method-option"
            aria-pressed={paymentMethod === "card_tap_demo"}
            disabled={processing}
            onClick={() => {
              setPaymentMethod("card_tap_demo");
              setError("");
            }}
          >
            <CreditCard size={20} />
            <span><strong>Tap card</strong><small>Demo terminal</small></span>
          </button>
        </div>

        {paymentMethod === "gcash_qr_demo" ? (
          <div className="demo-payment-panel">
            <DemoQrGraphic />
            <div>
              <h3>GCash QR demo</h3>
              <p>This is a joke QR graphic. It cannot be scanned or used to send money.</p>
            </div>
          </div>
        ) : (
          <div className="demo-payment-panel demo-card-panel">
            <span className="demo-terminal-icon"><Smartphone size={25} /><CreditCard size={25} /></span>
            <div>
              <h3>Tap card or device</h3>
              <p>Demo terminal <strong>DEMO-TAP-01</strong> will simulate approval. No card details are collected.</p>
            </div>
          </div>
        )}

        <p className="demo-warning" role="note">
          DEMO ONLY · NO REAL PAYMENT OR MONEY TRANSFER
        </p>

        {processing && (
          <div className="payment-status" role="status" aria-live="polite">
            Saving the demo checkout and updating inventory...
          </div>
        )}

        {error && (
          <p role="alert" className="payment-error">
            {error}
          </p>
        )}

        <div className="demo-payment-actions">
          <button
            type="button"
            className="primary-button"
            disabled={processing}
            onClick={() => void simulatePayment()}
          >
            {processing
              ? "Completing demo..."
              : paymentMethod === "gcash_qr_demo"
                ? "Simulate GCash payment"
                : "Simulate approved tap"}
          </button>
        </div>
      </section>
    </div>
  );
}
