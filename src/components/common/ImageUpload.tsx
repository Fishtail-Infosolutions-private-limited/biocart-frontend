"use client";

import { useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { toast } from "sonner";
import {
  LuUpload,
  LuImage,
  LuX,
  LuLoader,
  LuLink,
  LuCheck,
} from "react-icons/lu";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function ImageUpload({
  value = "",
  onChange,
  label = "Upload Image",
  placeholder = "https://cdn.example.com/image.png",
  className = "",
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [urlInput, setUrlInput] = useState(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WEBP, SVG).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB.");
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(10);

      const uploadedUrl = await uploadToCloudinary(file, (percent) => {
        setUploadProgress(percent);
      });

      onChange(uploadedUrl);
      setUrlInput(uploadedUrl);
      toast.success("Image uploaded to Cloudinary successfully!");
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Image upload failed.";
      toast.error("Cloudinary upload failed", { description: errorMsg });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleUrlSubmit = () => {
    if (!urlInput.trim()) {
      onChange("");
      return;
    }
    onChange(urlInput.trim());
    toast.success("Image URL set!");
  };

  const handleRemove = () => {
    onChange("");
    setUrlInput("");
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-foreground">
            {label}
          </label>
          <button
            type="button"
            onClick={() => setIsUrlMode(!isUrlMode)}
            className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
          >
            <LuLink className="size-3" />
            {isUrlMode ? "Upload File" : "Paste URL"}
          </button>
        </div>
      )}

      {/* Mode 1: URL Input Mode */}
      {isUrlMode ? (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <LuImage className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="url"
              placeholder={placeholder}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            type="button"
            onClick={handleUrlSubmit}
            className="flex items-center gap-1 rounded-xl bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <LuCheck className="size-3.5" />
            <span>Apply</span>
          </button>
        </div>
      ) : (
        /* Mode 2: Cloudinary Drag & Drop / File Selector */
        <div>
          {value ? (
            /* Preview of Uploaded Image */
            <div className="relative flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
              <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted flex items-center justify-center">
                <img
                  src={value}
                  alt="Uploaded preview"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://via.placeholder.com/150?text=Invalid+Image";
                  }}
                />
              </div>
              <div className="flex flex-1 flex-col overflow-hidden">
                <span className="truncate text-xs font-bold text-foreground">
                  {value.split("/").pop() || "Uploaded Image"}
                </span>
                <span className="truncate text-[10px] text-muted-foreground">
                  {value}
                </span>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-green-600">
                  <LuCheck className="size-3" /> Ready
                </span>
              </div>
              <button
                type="button"
                onClick={handleRemove}
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                title="Remove image"
              >
                <LuX className="size-4" />
              </button>
            </div>
          ) : (
            /* Upload Dropzone */
            <label className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card/50 p-6 text-center transition-all hover:border-primary/50 hover:bg-muted/30 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="absolute inset-0 size-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              {isUploading ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <LuLoader className="size-7 animate-spin text-primary" />
                  <span className="text-xs font-bold text-foreground">
                    Uploading to Cloudinary... {uploadProgress}%
                  </span>
                  <div className="h-1.5 w-36 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <LuUpload className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Click to upload image to Cloudinary
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Supports PNG, JPG, WEBP, SVG (Max 10MB)
                    </p>
                  </div>
                </div>
              )}
            </label>
          )}
        </div>
      )}
    </div>
  );
}

export default ImageUpload;
