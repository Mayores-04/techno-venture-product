import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kwenta | Smart Shopping Cart",
  description: "Track your grocery spending, stay within budget, and check out smarter with Kwenta.",
  applicationName: "Kwenta Smart Cart",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Kwenta",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a1117",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
