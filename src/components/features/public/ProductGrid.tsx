"use client";

import { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { LuLayoutGrid, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useState, useEffect, useCallback } from "react";

interface ProductGridProps {
  products: Product[];
  title?: string;
  subtitle?: string;
  hideHeader?: boolean;
}

function ProductGrid({
  products,
  title = "All Products",
  subtitle = "Browse the full collection",
  hideHeader = false,
}: ProductGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  useEffect(() => {
    const updatePageSize = () => {
      setPageSize(window.innerWidth >= 1024 ? 20 : 12);
    };
    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [products]);

  if (!products || products.length === 0) return null;

  const totalPages = Math.ceil(products.length / pageSize);
  const startIdx = (currentPage - 1) * pageSize;
  const visibleProducts = products.length > pageSize ? products.slice(startIdx, startIdx + pageSize) : products;
  const showPagination = products.length > pageSize;

  const goToPage = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
        document.getElementById("products-grid-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    },
    [totalPages]
  );

  return (
    <div id="products-grid-section" className="w-full">
      {/* Section Header */}
      {!hideHeader && (
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <LuLayoutGrid className="size-4.5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground sm:text-xl">
                {title}
              </h2>
              <p className="text-xs text-muted-foreground">
                {subtitle}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-t border-l border-border">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Local Pagination Controls if client array */}
      {showPagination && (
        <div className="mt-8 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-all hover:bg-muted disabled:opacity-30 cursor-pointer"
            >
              <LuChevronLeft className="size-4" />
            </button>
            <span className="text-xs font-bold text-foreground px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-all hover:bg-muted disabled:opacity-30 cursor-pointer"
            >
              <LuChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductGrid;
