"use client";

import { useState, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminProducts, deleteAdminProduct } from "@/lib/api/admin";
import type { AdminProduct } from "@/lib/api/admin";
import ConfirmModal from "@/components/common/ConfirmModal";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  LuSearch,
  LuLoader,
  LuPackage,
  LuTrash2,
  LuCircleCheck,
  LuCircleX,
  LuStar,
  LuTrendingUp,
  LuChevronLeft,
  LuChevronRight,
  LuFilter,
  LuX,
  LuUser,
} from "react-icons/lu";

function AdminProductsContent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const influencerIdParam = searchParams.get("influencer_id");
  const influencerId = influencerIdParam ? Number(influencerIdParam) : undefined;

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-products", { search, page, influencerId }],
    queryFn: () =>
      getAdminProducts({
        search: search || undefined,
        influencer_id: influencerId,
        page,
        per_page: 20,
      }),
  });

  const products: AdminProduct[] = data?.data || [];
  const meta = data?.meta;

  const deleteMutation = useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: (res) => {
      toast.success(res.message || "Product deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setDeletingProduct(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product.");
      setDeletingProduct(null);
    },
  });

  const clearInfluencerFilter = () => {
    router.push("/admin/products");
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Product Management
          </h1>
          <p className="text-xs text-muted-foreground">
            View, filter, and manage products across the platform
          </p>
        </div>
      </div>

      {/* Influencer Filter Banner */}
      {influencerId && (
        <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 p-3.5 text-xs font-semibold text-primary">
          <div className="flex items-center gap-2">
            <LuFilter className="size-4" />
            <span>
              Filtered by Influencer ID: <span className="font-bold">#{influencerId}</span>
            </span>
          </div>
          <button
            onClick={clearInfluencerFilter}
            className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1 text-xs font-bold text-primary-foreground hover:bg-primary/90"
          >
            <LuX className="size-3.5" />
            <span>Show All Products</span>
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <LuSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search products by title..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <LuLoader className="size-6 animate-spin text-primary" />
        </div>
      ) : products.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
          <LuPackage className="size-10 text-muted-foreground/50" />
          <p className="text-sm font-semibold text-muted-foreground">
            No products found
          </p>
          {influencerId && (
            <button
              onClick={clearInfluencerFilter}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Clear influencer filter
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Products Table (Desktop) */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Influencer
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Flags
                  </th>
                  <th className="px-4 py-3 text-right font-bold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <LuPackage className="size-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <p className="truncate font-bold text-foreground max-w-[200px]">
                            {product.title}
                          </p>
                          {product.category && (
                            <p className="text-muted-foreground font-medium text-[11px]">
                              {product.category.name}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {product.influencer ? (
                        <Link
                          href={`/admin/users/${product.influencer.id}`}
                          className="flex items-center gap-1.5 font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          <LuUser className="size-3.5 text-muted-foreground" />
                          <span>@{product.influencer.username}</span>
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      Rs. {product.price}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          product.is_active
                            ? "bg-green-500/10 text-green-600"
                            : "bg-red-500/10 text-red-600"
                        }`}
                      >
                        {product.is_active ? (
                          <>
                            <LuCircleCheck className="size-3" /> Active
                          </>
                        ) : (
                          <>
                            <LuCircleX className="size-3" /> Inactive
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {product.is_featured && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-600">
                            <LuStar className="size-2.5" /> Featured
                          </span>
                        )}
                        {product.is_trending && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">
                            <LuTrendingUp className="size-2.5" /> Trending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setDeletingProduct(product)}
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive ml-auto"
                        title="Delete"
                      >
                        <LuTrash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <LuPackage className="size-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex flex-col overflow-hidden flex-1">
                  <span className="truncate text-xs font-bold text-foreground">
                    {product.title}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    Rs. {product.price} ·{" "}
                    {product.influencer
                      ? `@${product.influencer.username}`
                      : "No owner"}
                  </span>
                </div>
                <button
                  onClick={() => setDeletingProduct(product)}
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <LuTrash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Page {meta.current_page} of {meta.last_page} · {meta.total} total
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40"
                >
                  <LuChevronLeft className="size-3.5" /> Prev
                </button>
                <button
                  onClick={() => setPage(Math.min(meta.last_page, page + 1))}
                  disabled={page >= meta.last_page}
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40"
                >
                  Next <LuChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Delete Product Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) deleteMutation.mutate(deletingProduct.id);
        }}
        title={`Delete Product "${deletingProduct?.title}"?`}
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete Product"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <LuLoader className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
