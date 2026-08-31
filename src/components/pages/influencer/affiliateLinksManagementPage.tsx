"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyProducts,
  getAffiliateLinks,
  createAffiliateLink,
  updateAffiliateLink,
  deleteAffiliateLink,
} from "@/lib/api/influencer";
import { AffiliateLink, Product } from "@/lib/types";
import ImageUpload from "@/components/common/ImageUpload";
import ConfirmModal from "@/components/common/ConfirmModal";
import { ListSkeleton } from "@/components/common/SkeletonLoaders";
import { Select } from "@/components/ui/select";
import { toast } from "sonner";
import {
  LuLink,
  LuPlus,
  LuExternalLink,
  LuPencil,
  LuTrash2,
  LuCheck,
  LuX,
  LuMousePointerClick,
  LuShoppingBag,
  LuLoader,
} from "react-icons/lu";

function AffiliateLinksManagementPage() {
  const queryClient = useQueryClient();
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null,
  );

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<AffiliateLink | null>(null);
  const [deletingLink, setDeletingLink] = useState<AffiliateLink | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    product_id: 0,
    store_name: "Official Website",
    store_logo: "",
    affiliate_url: "",
    is_primary: false,
  });

  // Fetch Products
  const { data: productsData } = useQuery({
    queryKey: ["my-products"],
    queryFn: () => getMyProducts(1, 100),
  });

  const rawProductsData = productsData?.data;
  const products: Product[] = Array.isArray(rawProductsData)
    ? rawProductsData
    : Array.isArray((rawProductsData as { data?: Product[] })?.data)
      ? (rawProductsData as { data: Product[] }).data || []
      : [];

  const currentProductId = selectedProductId || products[0]?.id || 0;

  // Fetch Affiliate Links for Selected Product
  const { data: linksData, isLoading } = useQuery({
    queryKey: ["affiliate-links", currentProductId],
    queryFn: () => getAffiliateLinks(currentProductId),
    enabled: Boolean(currentProductId),
  });

  const linksList: AffiliateLink[] = linksData?.data || [];

  const saveMutation = useMutation({
    mutationFn: (payload: {
      productId: number;
      body: Record<string, unknown>;
    }) => {
      if (editingLink) {
        return updateAffiliateLink(editingLink.id, payload.body);
      }
      return createAffiliateLink(payload.productId, payload.body);
    },
    onSuccess: (res) => {
      toast.success(res.message || "Affiliate link saved successfully!");
      setIsModalOpen(false);
      setEditingLink(null);
      queryClient.invalidateQueries({
        queryKey: ["affiliate-links", currentProductId],
      });
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to save affiliate link.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteAffiliateLink(id),
    onSuccess: (res) => {
      toast.success(res.message || "Affiliate link deleted.");
      setDeletingLink(null);
      queryClient.invalidateQueries({
        queryKey: ["affiliate-links", currentProductId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete affiliate link.",
      );
      setDeletingLink(null);
    },
  });

  const handleOpenAddModal = () => {
    setEditingLink(null);
    setFormData({
      product_id: currentProductId || products[0]?.id || 0,
      store_name: "Official Website",
      store_logo: "",
      affiliate_url: "",
      is_primary: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (link: AffiliateLink) => {
    setEditingLink(link);
    setFormData({
      product_id: currentProductId,
      store_name: link.store_name,
      store_logo: link.store_logo || "",
      affiliate_url: link.affiliate_url,
      is_primary: link.is_primary,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.store_name.trim()) {
      toast.error("Store Name is required.");
      return;
    }
    if (!formData.affiliate_url.trim()) {
      toast.error("Affiliate URL is required.");
      return;
    }

    const targetProductId = formData.product_id || currentProductId;
    if (!targetProductId) {
      toast.error("Please select a product.");
      return;
    }

    saveMutation.mutate({
      productId: targetProductId,
      body: {
        store_name: formData.store_name.trim(),
        store_logo: formData.store_logo.trim() || null,
        affiliate_url: formData.affiliate_url.trim(),
        is_primary: formData.is_primary,
      },
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Affiliate Links
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage store affiliate URLs and tracking for each product
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95 hover:bg-primary/90"
        >
          <LuPlus className="size-4" />
          <span>Add Store Link</span>
        </button>
      </div>

      {/* Select Product Selector */}
      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <label className="text-xs font-semibold text-foreground">
          Select Product:
        </label>
        {products.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No products available. Please create a product first.
          </p>
        ) : (
          <Select
            value={currentProductId}
            onChange={(e) => setSelectedProductId(Number(e.target.value))}
          >
            {products.map((prod: Product) => (
              <option key={prod.id} value={prod.id}>
                {prod.title} (${parseFloat(String(prod.price)).toFixed(2)})
              </option>
            ))}
          </Select>
        )}
      </div>

      {/* Affiliate Links List */}
      {isLoading ? (
        <ListSkeleton count={5} />
      ) : linksList.length === 0 ? (
        <div className="flex min-h-[35vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 mb-3">
            <LuLink className="size-7 text-primary" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            No affiliate links added
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Add store affiliate links (Amazon, Walmart, Target, Daraz, etc.) to
            start earning commission!
          </p>
          <button
            onClick={handleOpenAddModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <LuPlus className="size-4" />
            <span>Add Store Link</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {linksList.map((link) => (
            <div
              key={link.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                  {link.store_logo ? (
                    <img
                      src={link.store_logo}
                      alt={link.store_name}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <LuShoppingBag className="size-6 text-primary" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {link.store_name}
                    </span>
                    {link.is_primary && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        Primary Store Button
                      </span>
                    )}
                  </div>
                  <a
                    href={link.affiliate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                  >
                    <span className="line-clamp-1 max-w-xs">
                      {link.affiliate_url}
                    </span>
                    <LuExternalLink className="size-3 shrink-0" />
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-border pt-2 sm:border-0 sm:pt-0">
                <span className="flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  <LuMousePointerClick className="size-3.5 text-primary" />
                  {link.clicks_count || 0} clicks
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(link)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    title="Edit Link"
                  >
                    <LuPencil className="size-4" />
                  </button>
                  <button
                    onClick={() => setDeletingLink(link)}
                    className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
                    title="Delete Link"
                  >
                    <LuTrash2 className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-md flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold text-foreground">
                {editingLink ? "Edit Store Link" : "Add Store Link"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
              >
                <LuX className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              {/* Product Selector */}
              {!editingLink && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-foreground">
                    Target Product *
                  </label>
                  <select
                    value={formData.product_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        product_id: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                  >
                    {products.map((prod: Product) => (
                      <option key={prod.id} value={prod.id}>
                        {prod.title} ($
                        {parseFloat(String(prod.price)).toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Store Name Input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-foreground">
                  Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.store_name}
                  onChange={(e) =>
                    setFormData({ ...formData, store_name: e.target.value })
                  }
                  placeholder="e.g. Amazon, Walmart, Daraz, Best Buy"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Store Logo Uploader */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Store Logo
                </label>
                <ImageUpload
                  value={formData.store_logo}
                  onChange={(url) =>
                    setFormData({ ...formData, store_logo: url })
                  }
                  placeholder="https://example.com/logo.png"
                />
              </div>

              {/* Affiliate URL Input */}
              <div>
                <label className="text-xs font-semibold text-foreground">
                  Affiliate URL *
                </label>
                <input
                  type="url"
                  required
                  value={formData.affiliate_url}
                  onChange={(e) =>
                    setFormData({ ...formData, affiliate_url: e.target.value })
                  }
                  placeholder="https://amazon.com/dp/B00XXX?tag=yourtag"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Primary Toggle */}
              <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_primary}
                  onChange={(e) =>
                    setFormData({ ...formData, is_primary: e.target.checked })
                  }
                  className="rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <span>Set as Primary Buy Store Button</span>
              </label>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
                >
                  {saveMutation.isPending ? (
                    <>
                      <LuLoader className="size-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <LuCheck className="size-4" />
                      <span>Save Link</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingLink)}
        onClose={() => setDeletingLink(null)}
        onConfirm={() => {
          if (deletingLink) deleteMutation.mutate(deletingLink.id);
        }}
        title={`Delete Link for "${deletingLink?.store_name}"?`}
        description="Are you sure you want to remove this retailer affiliate link? Tracking for this link will stop."
        confirmText="Delete Link"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

export default AffiliateLinksManagementPage;
