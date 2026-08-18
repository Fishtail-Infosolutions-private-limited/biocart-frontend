"use client";

import Link from "next/link";

function Footer() {
  return (
    <footer className="w-full border-t border-border bg-muted/30 dark:bg-card/50 transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
        {/* Top Grid Section */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {/* Section 1: Brand & Tagline */}
          <div className="flex flex-col gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src="/images/logo.png"
                alt="Bio-Cart Logo"
                className="h-8 w-auto object-contain"
              />
              <span className="text-lg font-semibold text-foreground">
                Bio-Cart
              </span>
            </Link>
            <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground max-w-sm">
              One link for all your products. Create your personalized
              influencer storefront in minutes and monetize your audience.
            </p>
          </div>

          {/* Section 2: Quick Links */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs sm:text-sm font-semibold tracking-wider text-foreground uppercase">
              Navigation
            </h3>
            <ul className="flex flex-col gap-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-primary transition-colors"
                >
                  Browse Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Section 3: For Creators */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs sm:text-sm font-semibold tracking-wider text-foreground uppercase">
              For Influencers
            </h3>
            <p className="text-xs text-muted-foreground">
              Join thousands of creators sharing their product recommendations.
            </p>
            <Link
              href="/register"
              className="mt-1 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 w-fit"
            >
              Create Your Storefront
            </Link>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 sm:mt-10 flex items-center justify-center border-t border-border pt-6 text-xs text-muted-foreground text-center">
          <p>© 2026 Bio-Cart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
