"use client";

import Link from "next/link";
import { LuInstagram, LuTwitter, LuYoutube, LuHeart } from "react-icons/lu";

function Footer() {
  return (
    <footer className="w-full border-t border-border bg-muted/30 dark:bg-card/50 transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        
        {/* Top Grid Section */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          
          {/* Section 1: Brand & Tagline */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-tr from-[#E1306C] via-[#FCAF45] to-[#0095F6] text-white font-bold text-sm shadow-sm">
                B
              </div>
              <span className="text-lg font-bold text-foreground">Bio-Cart</span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              One link for all your products. Create your personalized influencer storefront in minutes and monetize your audience.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-xl border border-border bg-background text-[#E1306C] shadow-sm transition-transform hover:scale-110"
                aria-label="Instagram"
              >
                <LuInstagram className="size-4.5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-xl border border-border bg-background text-[#1DA1F2] shadow-sm transition-transform hover:scale-110"
                aria-label="Twitter"
              >
                <LuTwitter className="size-4.5" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-xl border border-border bg-background text-[#FF0000] shadow-sm transition-transform hover:scale-110"
                aria-label="YouTube"
              >
                <LuYoutube className="size-4.5" />
              </a>
            </div>
          </div>

          {/* Section 2: Quick Links */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold tracking-wider text-foreground uppercase">
              Navigation
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-primary transition-colors">
                  Browse Products
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Section 3: Legal */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold tracking-wider text-foreground uppercase">
              Legal & Policy
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/privacy" className="hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-primary transition-colors">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Section 4: For Creators */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-bold tracking-wider text-foreground uppercase">
              For Influencers
            </h3>
            <p className="text-xs text-muted-foreground">
              Join thousands of creators sharing their product recommendations.
            </p>
            <Link
              href="/register"
              className="mt-1 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              Create Your Storefront
            </Link>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row text-xs text-muted-foreground">
          <p>© 2026 Bio-Cart. All rights reserved.</p>
          <p className="flex items-center gap-1">
            <span>Made with</span>
            <LuHeart className="size-3 text-destructive fill-destructive" />
            <span>for Creators everywhere</span>
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
