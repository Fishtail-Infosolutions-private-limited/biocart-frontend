"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

function PublicLayout({ children }: PublicLayoutProps) {
  const pathname = usePathname();

  // Show Navbar and Footer only on Home page and Browse / Search / Category pages.
  // Hide Navbar and Footer on Influencer storefront pages (/[username]) and Product Detail pages (/products/[slug], /product/[slug]).
  const isHome = pathname === "/";
  const isBrowse =
    Boolean(pathname?.startsWith("/search")) ||
    Boolean(pathname?.startsWith("/category"));
  const showNavAndFooter = isHome || isBrowse;

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans antialiased">
      {showNavAndFooter && <Navbar />}
      <main className="flex-1">{children}</main>
      {showNavAndFooter && <Footer />}
    </div>
  );
}

export default PublicLayout;
