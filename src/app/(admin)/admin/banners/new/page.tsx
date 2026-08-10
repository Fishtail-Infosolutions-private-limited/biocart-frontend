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
  const [position, setPosition] = useState("homepage");
  const [isActive, setIsActive] = useState(true);

  const createMutation = useMutation({
    mutationFn: createBanner,
    onSuccess: () => {
      toast.success("Banner created successfully!");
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
    if (!title || !imageUrl) {
      toast.error("Please fill in required fields.");
      return;
    }
    createMutation.mutate({
      title,
      image_url: imageUrl,
      link_url: linkUrl || undefined,
      position,
      is_active: isActive,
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
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">
          Add New Banner
        </h1>
        <p className="text-xs text-muted-foreground">
          Create a new promotional banner image for the home page carousel
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-foreground">
            Banner Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Summer Sale 50% Off"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Cloudinary Image Upload */}
        <ImageUpload
          value={imageUrl}
          onChange={(url) => setImageUrl(url)}
          label="Banner Image (Upload to Cloudinary) *"
          placeholder="https://res.cloudinary.com/..."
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

        {/* Position */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-foreground">
            Display Position
          </label>
          <div className="relative">
            <LuLayers className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
            >
              <option value="homepage">Homepage Hero Slider</option>
              <option value="sidebar">Sidebar Banner</option>
              <option value="category">Category Page Top</option>
            </select>
          </div>
        </div>

        {/* Status Toggle */}
        <div className="flex items-center gap-3">
          <input
            id="is_active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <label htmlFor="is_active" className="text-xs font-semibold text-foreground cursor-pointer">
            Publish Immediately (Active)
          </label>
        </div>

        {/* Submit */}
        <div className="mt-2 flex justify-end gap-3 border-t border-border pt-4">
          <Link
            href="/admin/banners"
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-50"
          >
            {createMutation.isPending ? (
              <>
                <LuLoader className="size-4 animate-spin" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <LuCheck className="size-4" />
                <span>Save Banner</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
