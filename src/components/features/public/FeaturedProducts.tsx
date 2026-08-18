"use client";

import { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { LuStar, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { useState, useEffect, useCallback } from "react";

interface FeaturedProductsProps {
  products: Product[];
}

function FeaturedProducts({ products }: FeaturedProductsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Responsive page size: 6 on mobile, 12 on desktop
  useEffect(() => {
    const updatePageSize = () => {
      setPageSize(window.innerWidth >= 1024 ? 12 : 6);
    };
    updatePageSize();
    window.addEventListener("resize", updatePageSize);
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  // Reset page when pageSize changes
  useEffect(() => {
    setCurrentPage(1);
  }, [pageSize]);

  if (products.length === 0) return null;

  const totalPages = Math.ceil(products.length / pageSize);
  const startIdx = (currentPage - 1) * pageSize;
  const visibleProducts = products.slice(startIdx, startIdx + pageSize);
  const showPagination = products.length > pageSize;

  const goToPage = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
        // Smooth scroll to section
        document.getElementById("featured-products-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    },
    [totalPages],
  );

  // Generate page numbers with ellipsis
  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 5)
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | "...")[] = [];
    if (currentPage <= 3) {
      pages.push(1, 2, 3, "...", totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(
        1,
        "...",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "...",
        totalPages,
      );
    }
    return pages;
  };

  return (
    <section
      id="featured-products-section"
      className="mx-auto max-w-7xl px-4 py-10 scroll-mt-4"
    >
      {/* Section Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10">
            <LuStar className="size-4.5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Featured Picks
            </h2>
            <p className="text-xs text-muted-foreground">
              Hand-picked recommendations
              {showPagination && (
                <span className="ml-1 text-muted-foreground/70">
                  · {products.length} products
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Quick Prev / Next for header */}
        {showPagination && (
          <div className="hidden items-center gap-1.5 sm:flex">
            <span className="mr-2 text-xs font-medium text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <LuChevronLeft className="size-4" />
            </button>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <LuChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination Controls */}
      {showPagination && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="flex items-center gap-1.5">
            {/* Previous */}
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-all hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <LuChevronLeft className="size-4" />
            </button>

            {/* Page Numbers */}
            {getPageNumbers().map((pageNum, idx) =>
              pageNum === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex size-9 items-center justify-center text-xs text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={`flex size-9 items-center justify-center rounded-xl text-xs font-semibold transition-all ${
                    currentPage === pageNum
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {pageNum}
                </button>
              ),
            )}

            {/* Next */}
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-all hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <LuChevronRight className="size-4" />
            </button>
          </div>

          {/* Info Text */}
          <p className="text-[11px] text-muted-foreground">
            Showing {startIdx + 1}–
            {Math.min(startIdx + pageSize, products.length)} of{" "}
            {products.length} featured products
          </p>
        </div>
      )}
    </section>
  );
}

export default FeaturedProducts;
