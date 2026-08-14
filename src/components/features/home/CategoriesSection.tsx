"use client";

import Link from "next/link";
import { CategoryItem } from "@/lib/types";
import { LuLayoutGrid, LuArrowRight } from "react-icons/lu";

interface CategoriesSectionProps {
  categories: CategoryItem[];
}

export function CategoriesSection({ categories }: CategoriesSectionProps) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Explore Categories
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Browse products and storefront recommendations by department
            </p>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group shrink-0"
          >
            <span>All Categories</span>
            <LuArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/search?category_id=${category.id}&type=product`}
              className="group flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/40 hover:bg-muted/40 hover:shadow-md hover:-translate-y-0.5"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                {category.icon ? (
                  <img
                    src={category.icon}
                    alt={category.name}
                    className="size-5 object-contain"
                  />
                ) : (
                  <LuLayoutGrid className="size-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
                <span className="text-[10px] font-medium text-muted-foreground group-hover:text-primary transition-colors">
                  Browse items →
                </span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

export default CategoriesSection;
