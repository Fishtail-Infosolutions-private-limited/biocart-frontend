"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  Banner,
} from "@/lib/api/admin";
import ImageUpload from "@/components/common/ImageUpload";
import ConfirmModal from "@/components/common/ConfirmModal";
import { CardGridSkeleton } from "@/components/common/SkeletonLoaders";
import { toast } from "sonner";
import {
  LuImage,
  LuPlus,
  LuLoader,
  LuTrash2,
  LuPencil,
  LuCircleCheck,
  LuCircleX,
  LuExternalLink,
  LuX,
  LuCheck,
  LuCalendar,
  LuLayers,
  LuLink,
} from "react-icons/lu";

export default function AdminBannersPage() {
  const queryClient = useQueryClient();

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [deletingBanner, setDeletingBanner] = useState<Banner | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [position, setPosition] = useState("homepage");
  const [displayOrder, setDisplayOrder] = useState<string>("0");
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  // Fetch Banners Query
  const { data, isLoading } = useQuery({
    queryKey: ["admin-banners"],
    queryFn: getBanners,
  });

  const rawBanners = data?.data;
  const banners: Banner[] = Array.isArray(rawBanners)
    ? rawBanners
    : rawBanners &&
        typeof rawBanners === "object" &&
        Array.isArray((rawBanners as Record<string, unknown>).data)
      ? ((rawBanners as Record<string, unknown>).data as Banner[])
      : [];

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: createBanner,
    onSuccess: (res) => {
      toast.success(res.message || "Banner created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      closeModal();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = err.response?.data?.message || "Failed to create banner.";
      toast.error("Error", { description: msg });
    },
  });

  // Update Mutation
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updateBanner>[1];
    }) => updateBanner(id, data),
    onSuccess: (res) => {
      toast.success(res.message || "Banner updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      closeModal();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = err.response?.data?.message || "Failed to update banner.";
      toast.error("Error", { description: msg });
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: deleteBanner,
    onSuccess: (res) => {
      toast.success(res.message || "Banner deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      setDeletingBanner(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete banner.");
      setDeletingBanner(null);
    },
  });

  const openCreateModal = () => {
    setEditingBanner(null);
    setTitle("");
    setImageUrl("");
    setLinkUrl("");
    setPosition("homepage");
    setDisplayOrder("0");
    setIsActive(true);
    setStartsAt("");
    setEndsAt("");
    setIsModalOpen(true);
  };

  const openEditModal = (banner: Banner) => {
    setEditingBanner(banner);
    setTitle(banner.title);
    setImageUrl(banner.image_url);
    setLinkUrl(banner.link_url || "");
    setPosition(banner.position || "homepage");
    setDisplayOrder(String(banner.display_order ?? 0));
    setIsActive(banner.is_active ?? true);
    setStartsAt(banner.starts_at ? banner.starts_at.split("T")[0] : "");
    setEndsAt(banner.ends_at ? banner.ends_at.split("T")[0] : "");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBanner(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      toast.error("Title and Banner Image are required.");
      return;
    }

    const orderNum =
      displayOrder === "" ? 0 : Math.max(0, parseInt(displayOrder, 10) || 0);

    const payload = {
      title: title.trim(),
      image_url: imageUrl.trim(),
      link_url: linkUrl.trim() || null,
      position: position.trim() || "homepage",
      display_order: orderNum,
      is_active: isActive,
      starts_at: startsAt || null,
      ends_at: endsAt || null,
    };

    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Promotional Banners
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage home page hero sliders, promotional campaigns, and position
            banners
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98]"
        >
          <LuPlus className="size-4" />
          <span>Add New Banner</span>
        </button>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : banners.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
          <LuImage className="size-10 text-muted-foreground/50" />
          <p className="text-sm font-semibold text-muted-foreground">
            No banners active
          </p>
          <button
            onClick={openCreateModal}
            className="text-xs font-semibold text-primary hover:underline"
          >
            + Create your first banner
          </button>
        </div>
      ) : (
        /* Banners Cards Grid */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:shadow-md"
            >
              {/* Banner Image Preview */}
              <div className="relative aspect-[21/9] w-full overflow-hidden bg-muted">
                {banner.image_url ? (
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://via.placeholder.com/600x250?text=Invalid+Image+URL";
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <LuImage className="size-8" />
                  </div>
                )}

                {/* Active Status Badge */}
                <div className="absolute top-2.5 right-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-md backdrop-blur-md ${
                      banner.is_active
                        ? "bg-green-500/90 text-white"
                        : "bg-red-500/90 text-white"
                    }`}
                  >
                    {banner.is_active ? (
                      <LuCircleCheck className="size-3" />
                    ) : (
                      <LuCircleX className="size-3" />
                    )}
                    {banner.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              {/* Banner Info */}
              <div className="flex flex-1 flex-col justify-between p-4 gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-foreground text-sm truncate">
                      {banner.title}
                    </h3>
                    <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground shrink-0">
                      Pos: {banner.position || "homepage"}
                    </span>
                  </div>

                  {banner.link_url && (
                    <a
                      href={banner.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                    >
                      <span className="truncate max-w-[220px]">
                        {banner.link_url}
                      </span>
                      <LuExternalLink className="size-3 shrink-0" />
                    </a>
                  )}
                </div>

                {/* Dates & Order Footer */}
                <div className="flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <LuCalendar className="size-3" />
                    {banner.starts_at || banner.ends_at ? (
                      <span>
                        {banner.starts_at
                          ? banner.starts_at.split("T")[0]
                          : "Now"}{" "}
                        →{" "}
                        {banner.ends_at
                          ? banner.ends_at.split("T")[0]
                          : "Forever"}
                      </span>
                    ) : (
                      <span>Always Active</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(banner)}
                      className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                      title="Edit Banner"
                    >
                      <LuPencil className="size-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingBanner(banner)}
                      className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      title="Delete Banner"
                    >
                      <LuTrash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT BANNER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-lg flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold text-foreground">
                {editingBanner ? "Edit Banner" : "Add New Promotional Banner"}
              </h2>
              <button
                onClick={closeModal}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <LuX className="size-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Banner Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Banner Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Gaming Sale 50% Off"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Image Upload */}
              <ImageUpload
                value={imageUrl}
                onChange={(url) => setImageUrl(url)}
                label="Banner Image *"
                placeholder="https://example.com/banner.jpg"
                minAspectRatio={1.8}
                maxAspectRatio={3.6}
                minWidth={800}
                recommendedDimensions="1920 × 720px or 1600 × 600px (~2.4:1 to 2.67:1 wide banner)"
                aspectRatioMessage="Square or portrait images cannot be uploaded for hero banners. Please upload a wide landscape banner (1920×720px or 1600×600px, ~2.4:1 ratio)."
              />

              {/* Link URL */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Target Link URL (Optional)
                </label>
                <div className="relative">
                  <LuLink className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="url"
                    placeholder="https://biocart.com/products/summer-sale"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Position & Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Display Position
                  </label>
                  <div className="relative">
                    <LuLayers className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <select
                      value="homepage"
                      disabled={true}
                      className="w-full rounded-xl border border-border bg-muted/50 py-2.5 pl-9 pr-4 text-xs font-semibold text-foreground cursor-not-allowed opacity-80 focus:outline-none"
                    >
                      <option value="homepage">Homepage Hero Slider</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Schedule Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Is Active Toggle */}
              <div className="flex items-center gap-3 pt-1">
                <input
                  id="banner_is_active"
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <label
                  htmlFor="banner_is_active"
                  className="text-xs font-semibold text-foreground cursor-pointer"
                >
                  Publish Immediately (Active)
                </label>
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-50"
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <>
                      <LuLoader className="size-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <LuCheck className="size-4" />
                      <span>
                        {editingBanner ? "Save Changes" : "Create Banner"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Banner Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingBanner)}
        onClose={() => setDeletingBanner(null)}
        onConfirm={() => {
          if (deletingBanner) deleteMutation.mutate(deletingBanner.id);
        }}
        title={`Delete Banner "${deletingBanner?.title}"?`}
        description="Are you sure you want to delete this promotional banner? This action cannot be undone."
        confirmText="Delete Banner"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
