export const demoPaymentMethods = ["gcash_qr_demo", "card_tap_demo"] as const;

export type DemoPaymentMethod = (typeof demoPaymentMethods)[number];
export type PaymentMethod = "cash" | DemoPaymentMethod;

export function isDemoPaymentMethod(value: unknown): value is DemoPaymentMethod {
  return value === "gcash_qr_demo" || value === "card_tap_demo";
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case "cash":
      return "Cash";
    case "gcash_qr_demo":
      return "GCash QR · Demo";
    case "card_tap_demo":
      return "Tap card · Demo";
  }
}
