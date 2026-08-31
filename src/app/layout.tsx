import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AppToaster, TanstackProvider, ThemeProvider } from "@/lib";
import AuthGuard from "@/components/shared/AuthGuard";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-poppins",
});

const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") ||
  "https://api.biocart.dailyworkreport.com";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://biocart.com",
  ),

  title: {
    template: "%s | Bio-Cart",
    default: "Bio-Cart – One Link for All Your Products",
  },

  description:
    "Bio-Cart helps influencers create a personalized storefront with one link. Share all your products, get analytics, and boost affiliate sales.",

  keywords: [
    "influencer storefront",
    "link in bio",
    "affiliate marketing",
    "product catalog",
    "influencer tools",
    "bio link",
  ],

  authors: [{ name: "Bio-Cart", url: "https://biocart.com" }],
  creator: "Bio-Cart",
  publisher: "Bio-Cart",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title: "Bio-Cart – One Link for All Your Products",
    description:
      "Create your personalized storefront in minutes. Share products, track clicks, and grow your affiliate income.",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://biocart.com",
    siteName: "Bio-Cart",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Bio-Cart – Influencer Storefront Platform",
      },
    ],
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Bio-Cart – One Link for All Your Products",
    description:
      "Create your personalized storefront in minutes. Share products, track clicks, and grow your affiliate income.",
    images: ["/og-image.png"],
    creator: "@biocart",
    site: "@biocart",
  },

  alternates: {
    canonical: "/",
  },

  category: "Technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        poppins.className,
        poppins.variable,
        "font-sans",
      )}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href={API_ORIGIN} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={API_ORIGIN} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <TanstackProvider>
            <AuthGuard>{children}</AuthGuard>
          </TanstackProvider>
          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
