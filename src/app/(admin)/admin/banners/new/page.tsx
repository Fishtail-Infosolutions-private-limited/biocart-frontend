"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createBanner } from "@/lib/api/admin";
import ImageUpload from "@/components/common/ImageUpload";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import {
  LuArrowLeft,
  LuLink,
  LuLoader,
  LuCheck,
  LuLayers,
} from "react-icons/lu";

export default function NewBannerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState<string>("0");
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const createMutation = useMutation({
    mutationFn: createBanner,
    onSuccess: (res) => {
      toast.success(res.message || "Banner created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      router.push("/admin/banners");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create banner.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      toast.error("Please fill in required title and image fields.");
      return;
    }
    const orderNum =
      displayOrder === "" ? 0 : Math.max(0, parseInt(displayOrder, 10) || 0);

    createMutation.mutate({
      title: title.trim(),
      image_url: imageUrl.trim(),
      link_url: linkUrl.trim() || null,
      position: "homepage",
      display_order: orderNum,
      is_active: isActive,
      starts_at: startsAt || null,
      ends_at: endsAt || null,
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-8 max-w-2xl">
      <Link
        href="/admin/banners"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <LuArrowLeft className="size-3.5" /> Back to Banners
      </Link>

      <div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          Add New Promotional Banner
        </h1>
        <p className="text-xs text-muted-foreground">
          Create a new promotional banner image for the homepage hero slider
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm"
      >
        {/* Title */}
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

        {/* Target Link */}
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

        {/* Status Toggle */}
        <div className="flex items-center gap-3 pt-1">
          <input
            id="is_active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <label
            htmlFor="is_active"
            className="text-xs font-semibold text-foreground cursor-pointer"
          >
            Publish Immediately (Active)
          </label>
        </div>

        {/* Submit */}
        <div className="mt-2 flex justify-end gap-3 border-t border-border pt-4">
          <Link
            href="/admin/banners"
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-50"
          >
            {createMutation.isPending ? (
              <>
                <LuLoader className="size-4 animate-spin" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <LuCheck className="size-4" />
                <span>Create Banner</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
