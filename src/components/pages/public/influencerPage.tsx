"use client";

import { StorefrontResponse } from "@/lib";
import { influencerHome } from "@/lib/api/public";
import { useQuery } from "@tanstack/react-query";
import {
  InfluencerHero,
  FeaturedProducts,
  ProductGrid,
  StorefrontSkeleton,
} from "@/components/features/public";
import { LuTriangleAlert } from "react-icons/lu";

function InfluencerPage({ username }: { username: string }) {
  const { data, isLoading, isError, error } = useQuery<StorefrontResponse>({
    queryKey: ["influencer-home", username],
    queryFn: () => influencerHome({ username }),
  });

  if (isLoading) {
    return <StorefrontSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 mb-4">
          <LuTriangleAlert className="size-7 text-destructive" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          Something went wrong
        </h2>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {error.message || "We couldn't load this page. Please try again later."}
        </p>
      </div>
    );
  }

  const storefront = data?.data;
  if (!storefront) return null;

  const { influencer, featured_products, products } = storefront;

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <InfluencerHero influencer={influencer} />

      {/* Divider */}
      <div className="mx-auto max-w-7xl px-4">
        <div className="h-px bg-border" />
      </div>

      {/* Featured Products */}
      {featured_products.length > 0 && (
        <FeaturedProducts products={featured_products} />
      )}

      {/* All Products Grid */}
      {products.length > 0 && <ProductGrid products={products} />}

      {/* Empty State */}
      {featured_products.length === 0 && products.length === 0 && (
        <div className="flex min-h-[40vh] flex-col items-center justify-center px-4 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No products yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground/70">
            Check back soon for new recommendations!
          </p>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <p className="text-center text-xs text-muted-foreground">
          Powered by{" "}
          <span className="font-semibold text-primary">Bio-Cart</span>
        </p>
      </footer>
    </main>
  );
}

export default InfluencerPage;
