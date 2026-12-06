"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  LayoutDashboard,
  Package,
  Store,
} from "lucide-react";

import AdminSignOutButton from "@/src/components/admin/AdminSignOutButton";

const navigationItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/transactions", label: "Transactions", icon: ClipboardList },
];

const pageTitles: Record<string, string> = {
  "/admin": "Overview",
  "/admin/products": "Products",
  "/admin/inventory": "Inventory",
  "/admin/transactions": "Transactions",
};

export default function AdminNavigation({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const currentTitle = pageTitles[pathname] ?? "Admin";

  return (
    <div className="admin-shell">
      <a className="admin-skip-link" href="#admin-main">
        Skip to content
      </a>

      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/admin" aria-label="Mini Mart admin overview">
          <span className="admin-brand-icon">
            <Store size={20} />
          </span>
          <span>
            <strong>Mini Mart</strong>
            <small>STORE ADMIN</small>
          </span>
        </Link>

        <div className="admin-nav-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navigationItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;

            return (
              <Link
                className={`admin-nav-link${isActive ? " is-active" : ""}`}
                href={href}
                key={href}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {isActive && <span className="admin-nav-indicator" />}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-demo-card">
            <span className="admin-demo-icon">
              <ChartNoAxesCombined size={17} />
            </span>
            <div>
              <strong>Shared store data</strong>
              <p>Catalog, stock and sales synced</p>
            </div>
          </div>
          <Link className="admin-checkout-link" href="/">Open customer checkout</Link>
          <AdminSignOutButton />
        </div>
      </aside>

      <div className="admin-main-area">
        <header className="admin-topbar">
          <div className="admin-breadcrumb" aria-label="Breadcrumb">
            <span>Workspace</span>
            <span className="admin-breadcrumb-divider">/</span>
            <strong>{currentTitle}</strong>
          </div>
          <div className="admin-account">
            <span className="admin-live-dot" />
            <span className="admin-account-label">Admin</span>
            <span className="admin-avatar" aria-hidden="true">A</span>
          </div>
        </header>

        <main className="admin-content" id="admin-main">
          {children}
        </main>

        <footer className="admin-footer">
          <span>Mini Mart admin</span>
          <span>Store catalog · Inventory · Cash sales</span>
        </footer>
      </div>
    </div>
  );
}
