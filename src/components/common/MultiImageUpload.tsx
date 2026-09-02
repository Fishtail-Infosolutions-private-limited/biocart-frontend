"use client";

import { useState } from "react";
import { uploadImage, deleteImage } from "@/lib/upload";
import { getImageUrl, handleImageError, validateImageUrl } from "@/lib/utils";
import { toast } from "sonner";
import {
  LuUpload,
  LuImage,
  LuX,
  LuLoader,
  LuLink,
  LuPlus,
  LuStar,
} from "react-icons/lu";

interface MultiImageUploadProps {
  images?: string[];
  onChange: (urls: string[]) => void;
  label?: string;
  className?: string;
  required?: boolean;
  error?: string;
}

export function MultiImageUpload({
  images = [],
  onChange,
  label = "Product Images",
  className = "",
  required = false,
  error,
}: MultiImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [isValidatingUrl, setIsValidatingUrl] = useState(false);

  const validImages = images.filter((img): img is string =>
    Boolean(img && img.trim()),
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    const newUploadedUrls: string[] = [];

    for (const file of fileList) {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" is not a valid image file.`);
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds 15MB limit.`);
        continue;
      }

      try {
        setIsUploading(true);
        setUploadProgress(15);

        const uploadedUrl = await uploadImage(file, (percent) => {
          setUploadProgress(percent);
        });

        newUploadedUrls.push(uploadedUrl);
        toast.success(`"${file.name}" uploaded successfully!`);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : "Upload failed.";
        toast.error(`Upload failed for "${file.name}"`, { description: errorMsg });
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    }

    if (newUploadedUrls.length > 0) {
      onChange([...validImages, ...newUploadedUrls]);
    }

    // Reset input
    e.target.value = "";
  };

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    const url = urlInput.trim();

    if (validImages.includes(url)) {
      toast.error("This image URL has already been added.");
      return;
    }

    try {
      setIsValidatingUrl(true);
      const validation = await validateImageUrl(url);
      if (!validation.valid) {
        toast.error("Invalid Image URL", {
          description:
            validation.reason ||
            "This URL is not a valid image link. Please provide a direct link ending in .png, .jpg, .jpeg, .webp, etc.",
        });
        return;
      }

      onChange([...validImages, url]);
      setUrlInput("");
      toast.success("Image URL added!");
    } catch {
      toast.error("Invalid Image URL", {
        description:
          "Could not verify this image link. Please ensure it points to a valid image file.",
      });
    } finally {
      setIsValidatingUrl(false);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    const imageToDelete = validImages[indexToRemove];
    if (imageToDelete) {
      deleteImage(imageToDelete);
    }
    const updated = validImages.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const selected = validImages[index];
    const updated = [
      selected,
      ...validImages.filter((_, idx) => idx !== index),
    ];
    onChange(updated);
    toast.success("Primary product image set!");
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Label and Toggle Mode */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
          <span>{label}</span>
          {required && <span className="text-destructive">*</span>}
          <span className="text-[11px] font-normal text-muted-foreground">
            ({validImages.length}{" "}
            {validImages.length === 1 ? "image" : "images"})
          </span>
        </label>
        <button
          type="button"
          onClick={() => setIsUrlMode(!isUrlMode)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0 whitespace-nowrap ml-auto"
        >
          <LuLink className="size-3" />
          <span>{isUrlMode ? "Upload Files" : "Add by URL"}</span>
        </button>
      </div>

      {error && (
        <p className="text-xs font-medium text-destructive -mt-1">{error}</p>
      )}

      {/* Upload Controls */}
      {isUrlMode ? (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <LuImage className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="url"
              placeholder="https://example.com/product-image.png"
              value={urlInput}
              disabled={isValidatingUrl}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none disabled:opacity-50"
            />
          </div>
          <button
            type="button"
            onClick={handleAddUrl}
            disabled={isValidatingUrl || !urlInput.trim()}
            className="flex items-center gap-1 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
          >
            {isValidatingUrl ? (
              <LuLoader className="size-3.5 animate-spin" />
            ) : (
              <LuPlus className="size-3.5" />
            )}
            <span>{isValidatingUrl ? "Verifying..." : "Add"}</span>
          </button>
        </div>
      ) : (
        <label className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card/50 p-4 text-center transition-all hover:border-primary/50 hover:bg-muted/30 cursor-pointer">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            disabled={isUploading}
            className="absolute inset-0 size-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />
          {isUploading ? (
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <LuLoader className="size-4 animate-spin" />
              <span>Uploading image... {uploadProgress}%</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuUpload className="size-4" />
              </div>
              <span>Click to select or drop images to upload</span>
            </div>
          )}
        </label>
      )}

      {/* Image Previews Grid */}
      {validImages.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 pt-1">
          {validImages.map((url, index) => (
            <div
              key={index}
              className={`group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-all ${
                index === 0
                  ? "border-primary ring-1 ring-primary/40"
                  : "border-border"
              }`}
            >
              {/* Image Preview */}
              <div className="relative aspect-square w-full overflow-hidden bg-muted">
                <img
                  src={getImageUrl(url) || url}
                  alt={`Product Image ${index + 1}`}
                  className="h-full w-full object-cover"
                  onError={handleImageError}
                />

                {/* Primary Tag */}
                {index === 0 && (
                  <span className="absolute top-1.5 left-1.5 rounded-md bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-primary-foreground shadow">
                    Primary
                  </span>
                )}

                {/* Quick Action Overlay */}
                <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/50 opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(index)}
                      className="flex size-7 items-center justify-center rounded-lg bg-white/90 text-amber-600 shadow hover:bg-white"
                      title="Set as Main Image"
                    >
                      <LuStar className="size-3.5 fill-amber-500" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="flex size-7 items-center justify-center rounded-lg bg-destructive text-destructive-foreground shadow hover:bg-destructive/90"
                    title="Remove Image"
                  >
                    <LuX className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MultiImageUpload;
