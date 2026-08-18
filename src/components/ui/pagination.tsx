import * as React from "react";
import { LuChevronLeft, LuChevronRight, LuEllipsis } from "react-icons/lu";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  className?: string;
  scrollToTop?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  className = "",
  scrollToTop = true,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const handlePageClick = (page: number) => {
    if (page === currentPage || page < 1 || page > totalPages) return;
    onPageChange(page);
    if (scrollToTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    }
  };

  const getPageNumbers = (): (number | "ellipsis")[] => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("ellipsis");

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 border-t border-border pt-6 mt-8 w-full text-center",
        className,
      )}
    >
      {/* Centered Pagination Number Controls */}
      <div className="flex items-center justify-center gap-1.5 overflow-x-auto max-w-full py-0.5">
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage <= 1}
          className="flex h-9 items-center gap-1 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          aria-label="Previous Page"
        >
          <LuChevronLeft className="size-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Numbered Buttons */}
        {pages.map((p, idx) => {
          if (p === "ellipsis") {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="flex size-9 items-center justify-center text-xs text-muted-foreground select-none"
              >
                <LuEllipsis className="size-4" />
              </span>
            );
          }

          const isCurrent = p === currentPage;
          return (
            <button
              key={p}
              type="button"
              onClick={() => handlePageClick(p)}
              className={cn(
                "flex size-9 items-center justify-center rounded-xl text-xs font-semibold transition-all cursor-pointer",
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "border border-border bg-background text-foreground hover:bg-muted",
              )}
              aria-current={isCurrent ? "page" : undefined}
            >
              {p}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          type="button"
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="flex h-9 items-center gap-1 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
          aria-label="Next Page"
        >
          <span className="hidden sm:inline">Next</span>
          <LuChevronRight className="size-4" />
        </button>
      </div>

      {/* Page Info Subtext */}
      <span className="text-xs text-muted-foreground font-medium">
        Page{" "}
        <strong className="text-foreground font-semibold">{currentPage}</strong>{" "}
        of{" "}
        <strong className="text-foreground font-semibold">{totalPages}</strong>
      </span>
    </div>
  );
}

export default Pagination;
