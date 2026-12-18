"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  CreditCard,
  ClipboardList,
  Keyboard,
  ScanBarcode,
  ShoppingBag,
  ShoppingCart,
  Store,
} from "lucide-react";

import BarcodeInput from "@/src/components/checkout/BarcodeInput";
import Cart from "@/src/components/checkout/Cart";
import PaymentDialog from "@/src/components/checkout/PaymentDialog";
import ProductBrowser from "@/src/components/checkout/ProductBrowser";
import Receipt, { type ReceiptData } from "@/src/components/checkout/Receipt";
import Scanner from "@/src/components/checkout/Scanner";
import AuthSessionHandler from "@/src/components/admin/AuthSessionHandler";
import {
  formatMoney,
  normalizeBarcode,
  type CartItem,
  type Product,
} from "@/src/lib/products";
import type { DemoPaymentMethod } from "@/src/lib/payments";

const SCAN_COOLDOWN_MS = 1200;

type Screen = "scan" | "products" | "cart" | "checkout" | "payment" | "receipt";
type TabScreen = Extract<Screen, "scan" | "products" | "cart">;
type ScanMode = "camera" | "manual";

function getTabScreenFromUrl(): TabScreen {
  const view = new URLSearchParams(window.location.search).get("view");
  return view === "products" || view === "cart" ? view : "scan";
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("scan");
  const [scanMode, setScanMode] = useState<ScanMode>("camera");
  const [barcode, setBarcode] = useState("");
  const [budget, setBudget] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogError, setCatalogError] = useState("");
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const barcodeRef = useRef<HTMLInputElement>(null);
  const scanSoundRef = useRef<HTMLAudioElement>(null);
  const lastAcceptedScanTimeRef = useRef(0);
  const checkoutIdRef = useRef("");

  useEffect(() => {
    function syncScreenFromHistory() {
      setScreen(getTabScreenFromUrl());
    }

    syncScreenFromHistory();
    window.addEventListener("popstate", syncScreenFromHistory);
    return () => window.removeEventListener("popstate", syncScreenFromHistory);
  }, []);

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );
  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  useEffect(() => {
    if (screen !== "scan" && screen !== "products") return;

    let active = true;

    async function loadProducts(showLoading: boolean) {
      if (showLoading) setCatalogLoading(true);
      setCatalogError("");
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const result = (await response.json()) as {
          products?: Product[];
          error?: string;
        };
        if (!response.ok || !result.products) {
          throw new Error(
            result.error ?? "Could not load products from the store.",
          );
        }
        if (active) setProducts(result.products);
      } catch (error) {
        if (active) {
          setCatalogError(
            error instanceof Error
              ? error.message
              : "Could not load products from the store.",
          );
        }
      } finally {
        if (active && showLoading) setCatalogLoading(false);
      }
    }

    void loadProducts(products.length === 0);
    const refreshTimer = window.setInterval(() => {
      void loadProducts(false);
    }, 30_000);
    function refreshWhenVisible() {
      if (!document.hidden) void loadProducts(false);
    }
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [screen, products.length]);

  function showMessage(
    text: string,
    type: "success" | "error" | "info" = "info",
  ) {
    setStatusMessage({ text, type });
  }

  function navigateToTab(nextScreen: TabScreen) {
    const url = new URL(window.location.href);
    const nextView = nextScreen === "scan" ? null : nextScreen;

    if (url.searchParams.get("view") !== nextView) {
      if (nextView) {
        url.searchParams.set("view", nextView);
      } else {
        url.searchParams.delete("view");
      }

      window.history.pushState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    }

    setScreen(nextScreen);
  }

  function playScanSuccessSound() {
    const audio = scanSoundRef.current;

    if (!audio) return;

    audio.currentTime = 0;
    void audio.play().catch(() => {});
  }

  function addProductToCart(product: Product): boolean {
    if (product.stock <= 0) {
      showMessage(`${product.name} is currently unavailable.`, "error");
      return false;
    }

    const existing = cart.find((item) => item.id === product.id);

    if (existing && existing.quantity >= product.stock) {
      showMessage(
        "You have reached the available stock for this item.",
        "error",
      );
      return false;
    }

    checkoutIdRef.current = "";
    setCart(
      existing
        ? cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...cart, { ...product, quantity: 1 }],
    );

    showMessage(`${product.name} added to your cart.`, "success");
    playScanSuccessSound();
    return true;
  }

  function handleScan(value: string) {
    const code = value.trim();

    if (!code || screen === "payment" || Boolean(receipt)) return;

    const product = products.find(
      (item) => normalizeBarcode(item.barcode) === normalizeBarcode(code),
    );
    setBarcode("");

    if (catalogLoading) {
      showMessage(
        "The store catalog is still loading. Please try again.",
        "info",
      );
      return;
    }

    if (catalogError) {
      showMessage(catalogError, "error");
      return;
    }

    if (!product) {
      showMessage(
        "Barcode not recognized. Please check the item and try again.",
        "error",
      );
      return;
    }

    const existing = cart.find((item) => item.id === product.id);

    if (existing && existing.quantity >= product.stock) {
      showMessage("Maximum available quantity reached for this item.", "error");
      return;
    }

    const now = Date.now();
    if (now - lastAcceptedScanTimeRef.current < SCAN_COOLDOWN_MS) {
      return;
    }

    lastAcceptedScanTimeRef.current = now;
    addProductToCart(product);
  }

  function changeQuantity(id: number, quantity: number) {
    const item = cart.find((current) => current.id === id);

    if (!item) return;

    if (quantity <= 0) {
      removeItem(id);
      return;
    }

    if (quantity > item.stock) {
      showMessage("Requested quantity exceeds the available stock.", "error");
      return;
    }

    checkoutIdRef.current = "";
    setCart((current) =>
      current.map((currentItem) =>
        currentItem.id === id ? { ...currentItem, quantity } : currentItem,
      ),
    );

    setStatusMessage(null);
  }

  function removeItem(id: number) {
    checkoutIdRef.current = "";
    setCart((current) => current.filter((item) => item.id !== id));
    setStatusMessage({ text: "Item removed from your cart.", type: "info" });
  }

  function clearCart() {
    checkoutIdRef.current = "";
    setCart([]);
    setStatusMessage({ text: "Cart cleared.", type: "info" });
  }

  function proceedToCheckout() {
    if (cart.length === 0) {
      showMessage(
        "Add at least one item before continuing to checkout.",
        "error",
      );
      return;
    }

    setScreen("checkout");
    setStatusMessage(null);
  }

  async function completeDemoPayment(paymentMethod: DemoPaymentMethod) {
    if (!checkoutIdRef.current) {
      checkoutIdRef.current = crypto.randomUUID();
    }

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((item) => ({
          barcode: item.barcode,
          quantity: item.quantity,
        })),
        paymentMethod,
        demoPaymentConfirmed: true,
        checkoutId: checkoutIdRef.current,
      }),
    });
    const result = (await response.json()) as {
      error?: string;
      receipt?: {
        receipt_number: string;
        created_at: string;
        payment_method: DemoPaymentMethod;
        payment_status: "paid";
        items: Array<{
          id: number;
          barcode: string;
          name: string;
          price: number;
          stock: number;
          quantity: number;
        }>;
        total: number;
      };
    };

    if (!response.ok || !result.receipt) {
      throw new Error(
        result.error ?? "Demo checkout could not be completed. Please retry.",
      );
    }

    if (
      result.receipt.payment_status !== "paid" ||
      result.receipt.payment_method !== paymentMethod
    ) {
      throw new Error(
        "The server returned a different payment result. Please contact store staff.",
      );
    }

    setReceipt({
      number: result.receipt.receipt_number,
      date: new Date(result.receipt.created_at).toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      items: result.receipt.items.map((item) => ({
        id: item.id,
        barcode: item.barcode,
        name: item.name,
        price: Number(item.price),
        stock: item.stock,
        quantity: item.quantity,
      })),
      total: Number(result.receipt.total),
      paymentMethod: result.receipt.payment_method,
    });
    setCart([]);
    checkoutIdRef.current = "";
    setScreen("receipt");
    setStatusMessage(null);
  }

  function startNewSession() {
    setCart([]);
    setBarcode("");
    setBudget("");
    setReceipt(null);
    checkoutIdRef.current = "";
    setStatusMessage(null);
    setScreen("scan");
  }

  function handlePaymentClose() {
    setScreen("cart");
    setStatusMessage({
      text: "Payment cancelled. Your cart has been preserved.",
      type: "info",
    });
  }

  const activeInstructionStep =
    screen === "products"
      ? "products"
      : screen === "cart"
        ? "cart"
        : screen === "checkout" || screen === "payment" || screen === "receipt"
          ? "pay"
          : "scan";

  const renderScanScreen = () => (
    <div className="terminal-grid">
      <section className="terminal-column scanner-column">
        <div className="scan-controls-row">
          <div
            className="scan-mode-control"
            role="group"
            aria-label="Barcode entry mode"
          >
            <button
              type="button"
              className={
                scanMode === "camera"
                  ? "scan-mode-button is-active"
                  : "scan-mode-button"
              }
              aria-pressed={scanMode === "camera"}
              aria-label="Scan barcode using the camera"
              onClick={() => setScanMode("camera")}
            >
              <Camera size={16} />
              Scan
            </button>

            <button
              type="button"
              className={
                scanMode === "manual"
                  ? "scan-mode-button is-active"
                  : "scan-mode-button"
              }
              aria-pressed={scanMode === "manual"}
              aria-label="Enter barcode manually"
              onClick={() => setScanMode("manual")}
            >
              <Keyboard size={16} />
              Enter manually
            </button>
          </div>
        </div>

        {scanMode === "camera" ? (
          <Scanner onScan={handleScan} enabled={screen === "scan"} />
        ) : (
          <BarcodeInput
            value={barcode}
            onChange={setBarcode}
            onScan={handleScan}
            inputRef={barcodeRef}
            disabled={Boolean(receipt)}
          />
        )}

        {statusMessage && (
          <p
            role="status"
            className={`status-message status-message--${statusMessage.type}`}
          >
            {statusMessage.text}
          </p>
        )}
      </section>

      <section className="terminal-column cart-column">
        <Cart
          items={cart}
          budget={budget}
          onBudgetChange={setBudget}
          onQuantityChange={changeQuantity}
          onRemove={removeItem}
          onClear={clearCart}
          onCheckout={proceedToCheckout}
          disabled={Boolean(receipt)}
        />
      </section>
    </div>
  );

  const renderCheckoutScreen = () => (
    <section className="panel-card">
      <div className="panel-header">
        <div className="panel-title-wrap">
          <div className="panel-icon panel-icon--gray">
            <CreditCard size={20} />
          </div>

          <div>
            <p className="section-kicker">CHECKOUT</p>
            <h2>Review order</h2>
          </div>
        </div>
      </div>

      <div className="checkout-review-list">
        {cart.map((item) => (
          <div key={item.id} className="checkout-item-row">
            <div className="checkout-item-copy">
              <strong>{item.name}</strong>
              <span>
                {item.quantity} × {formatMoney(item.price)}
              </span>
            </div>
            <span>{formatMoney(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="checkout-total-box">
        <div>
          <span>Total</span>
          <strong>{formatMoney(total)}</strong>
        </div>
      </div>

      <div className="checkout-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => setScreen("cart")}
        >
          <ArrowLeft size={16} />
          Back to cart
        </button>

        <button
          type="button"
          className="primary-button"
          onClick={() => setScreen("payment")}
        >
          Confirm and continue
        </button>
      </div>
    </section>
  );

  return (
    <main className="checkout-app-shell">
      <AuthSessionHandler />
      <audio
        ref={scanSoundRef}
        src="/scanned_sound.mp3"
        preload="auto"
        aria-hidden="true"
      />

      <div className="terminal-shell">
        <section className="instruction-bar" aria-label="How to use this cart">
          <div className="instruction-bar-heading">
            <span className="instruction-bar-label">KWENTA SMART CART</span>
            <span className="instruction-bar-tagline">
              Shop smarter. Spend wiser. Check out faster.
            </span>
            <span className="instruction-bar-demo">DEMO PAYMENT MODES</span>
          </div>

          <ol className="instruction-steps">
            {[
              {
                id: "scan",
                title: "Scan items",
                description: "Scan each barcode.",
                icon: <ScanBarcode size={18} />,
              },
              {
                id: "products",
                title: "Browse products",
                description: "Check prices or add items.",
                icon: <ShoppingBag size={18} />,
              },
              {
                id: "cart",
                title: "Review cart",
                description: "Check quantities and total.",
                icon: <ClipboardList size={18} />,
              },
              {
                id: "pay",
                title: "Pay",
                description: "Choose demo QR or tap card.",
                icon: <CreditCard size={18} />,
              },
            ].map((step, index) => (
              <li
                key={step.id}
                className={
                  step.id === activeInstructionStep
                    ? "instruction-step is-active"
                    : "instruction-step"
                }
              >
                <span className="instruction-step-marker">
                  <span>{index + 1}</span>
                  {step.icon}
                </span>
                <span className="instruction-step-copy">
                  <strong>{step.title}</strong>
                  <small>{step.description}</small>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <div
          className={
            screen === "checkout"
              ? "screen-panel screen-panel--checkout"
              : "screen-panel"
          }
        >
          {catalogError && (
            <p className="status-message status-message--error" role="alert">
              {catalogError} <a href="/setup">View setup steps</a>
            </p>
          )}
          {catalogLoading && (
            <p className="status-message" role="status">
              Connecting to the store catalog...
            </p>
          )}
          {screen === "scan" && renderScanScreen()}

          {screen === "products" && (
            <ProductBrowser
              products={products}
              cartCount={itemCount}
              onAddToCart={addProductToCart}
            />
          )}

          {screen === "cart" && (
            <Cart
              items={cart}
              budget={budget}
              onBudgetChange={setBudget}
              onQuantityChange={changeQuantity}
              onRemove={removeItem}
              onClear={clearCart}
              onCheckout={proceedToCheckout}
              disabled={Boolean(receipt)}
            />
          )}

          {screen === "checkout" && renderCheckoutScreen()}

          {screen === "receipt" && receipt && (
            <Receipt receipt={receipt} onNewSession={startNewSession} />
          )}
        </div>

        {!receipt && screen !== "payment" && (
          <nav className="checkout-nav" aria-label="Smart checkout navigation">
            <button
              type="button"
              className={
                screen === "scan"
                  ? "checkout-nav-button is-active"
                  : "checkout-nav-button"
              }
              onClick={() => navigateToTab("scan")}
            >
              <ScanBarcode size={20} />
              <span>Scan</span>
            </button>

            <button
              type="button"
              className={
                screen === "products"
                  ? "checkout-nav-button is-active"
                  : "checkout-nav-button"
              }
              onClick={() => navigateToTab("products")}
            >
              <Store size={20} />
              <span>Products</span>
            </button>

            <button
              type="button"
              className={
                screen === "cart" || screen === "checkout"
                  ? "checkout-nav-button is-active"
                  : "checkout-nav-button"
              }
              onClick={() => navigateToTab("cart")}
            >
              <span className="checkout-nav-icon">
                <ShoppingCart size={20} />
                {itemCount > 0 && <strong>{itemCount}</strong>}
              </span>
              <span>Cart</span>
            </button>
          </nav>
        )}
      </div>

      {screen === "payment" && (
        <PaymentDialog
          total={total}
          onSuccess={completeDemoPayment}
          onClose={handlePaymentClose}
        />
      )}
    </main>
  );
}
