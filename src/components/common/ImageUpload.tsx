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
  LuCheck,
  LuInfo,
} from "react-icons/lu";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  /** Minimum aspect ratio required (e.g. 1.8 for wide banners, rejecting square or vertical images) */
  minAspectRatio?: number;
  /** Maximum aspect ratio allowed (e.g. 3.6) */
  maxAspectRatio?: number;
  /** Minimum pixel width (e.g. 800) */
  minWidth?: number;
  /** Minimum pixel height (e.g. 200) */
  minHeight?: number;
  /** User-facing recommended dimension text (e.g. "1920 × 720px or 1600 × 600px (~2.4:1 ratio)") */
  recommendedDimensions?: string;
  /** Custom error message when aspect ratio validation fails */
  aspectRatioMessage?: string;
}

function getImageDimensions(
  file: File
): Promise<{ width: number; height: number; aspectRatio: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        aspectRatio: img.naturalWidth / img.naturalHeight,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to inspect image file dimensions."));
    };
    img.src = objectUrl;
  });
}

function checkImageUrlDimensions(
  url: string
): Promise<{ width: number; height: number; aspectRatio: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        aspectRatio: img.naturalWidth / img.naturalHeight,
      });
    };
    img.onerror = () => {
      reject(new Error("Failed to load image from URL."));
    };
    img.src = url;
  });
}

export function ImageUpload({
  value = "",
  onChange,
  label = "Upload Image",
  placeholder = "https://cdn.example.com/image.png",
  className = "",
  minAspectRatio,
  maxAspectRatio,
  minWidth,
  minHeight,
  recommendedDimensions,
  aspectRatioMessage,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [urlInput, setUrlInput] = useState(value);
  const [isValidatingUrl, setIsValidatingUrl] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WEBP, SVG).");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      toast.error("File size must be under 15MB.");
      return;
    }

    try {
      // 1. Client-Side Dimension & Aspect Ratio Validation
      const { width, height, aspectRatio } = await getImageDimensions(file);

      if (minWidth && width < minWidth) {
        toast.error("Image Resolution Too Low", {
          description: `Image is ${width}px wide. Minimum required width is ${minWidth}px for optimal display quality.`,
        });
        e.target.value = "";
        return;
      }

      if (minHeight && height < minHeight) {
        toast.error("Image Resolution Too Low", {
          description: `Image is ${height}px high. Minimum required height is ${minHeight}px.`,
        });
        e.target.value = "";
        return;
      }

      if (minAspectRatio && aspectRatio < minAspectRatio) {
        toast.error("Invalid Image Aspect Ratio", {
          description:
            aspectRatioMessage ||
            `Square or vertical images (~${aspectRatio.toFixed(2)}:1 ratio) are not allowed. Please upload a wide landscape image (Recommended: ${
              recommendedDimensions || "1920×720px, ~2.4:1 to 2.67:1 ratio"
            }).`,
        });
        e.target.value = "";
        return;
      }

      if (maxAspectRatio && aspectRatio > maxAspectRatio) {
        toast.error("Invalid Image Aspect Ratio", {
          description:
            aspectRatioMessage ||
            `Image is too wide (~${aspectRatio.toFixed(2)}:1 ratio). Maximum allowed aspect ratio is ${maxAspectRatio}:1.`,
        });
        e.target.value = "";
        return;
      }

      // 2. Upload locally with Sharp WebP compression
      setIsUploading(true);
      setUploadProgress(15);

      const oldImageToDelete = value;

      const uploadedUrl = await uploadImage(file, (percent) => {
        setUploadProgress(percent);
      });

      // If there was an old image replaced, clean it up from storage
      if (oldImageToDelete && oldImageToDelete !== uploadedUrl) {
        deleteImage(oldImageToDelete);
      }

      onChange(uploadedUrl);
      setUrlInput(uploadedUrl);
      toast.success("Image uploaded successfully!");
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Image upload failed.";
      toast.error("Image upload failed", { description: errorMsg });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      e.target.value = "";
    }
  };

  const handleUrlSubmit = async () => {
    if (!urlInput.trim()) {
      onChange("");
      return;
    }

    const trimmedUrl = urlInput.trim();

    try {
      setIsValidatingUrl(true);

      // 1. Validate if URL is a genuine image link (rejecting PDFs and non-images)
      const validation = await validateImageUrl(trimmedUrl);
      if (!validation.valid) {
        toast.error("Invalid Image URL", {
          description:
            validation.reason ||
            "This URL is not a valid image link. Please provide a direct link ending in .png, .jpg, .jpeg, .webp, etc.",
        });
        return;
      }

      // 2. If dimension validation rules are set, test-load URL image dimensions
      if (minAspectRatio || maxAspectRatio || minWidth || minHeight) {
        try {
          const { width, height, aspectRatio } =
            await checkImageUrlDimensions(trimmedUrl);

          if (minWidth && width < minWidth) {
            toast.error("Image Resolution Too Low", {
              description: `Image is ${width}px wide. Minimum required width is ${minWidth}px.`,
            });
            return;
          }

          if (minHeight && height < minHeight) {
            toast.error("Image Resolution Too Low", {
              description: `Image is ${height}px high. Minimum required height is ${minHeight}px.`,
            });
            return;
          }

          if (minAspectRatio && aspectRatio < minAspectRatio) {
            toast.error("Invalid Image Aspect Ratio", {
              description:
                aspectRatioMessage ||
                `Square or vertical images (~${aspectRatio.toFixed(
                  2
                )}:1 ratio) are not allowed. Please upload a wide landscape image (Recommended: ${
                  recommendedDimensions ||
                  "1920×720px, ~2.4:1 to 2.67:1 ratio"
                }).`,
            });
            return;
          }

          if (maxAspectRatio && aspectRatio > maxAspectRatio) {
            toast.error("Invalid Image Aspect Ratio", {
              description:
                aspectRatioMessage ||
                `Image is too wide (~${aspectRatio.toFixed(
                  2
                )}:1 ratio). Maximum allowed aspect ratio is ${maxAspectRatio}:1.`,
            });
            return;
          }
        } catch {
          // If CORS blocks loading image dimensions directly, allow with warning
          console.warn("Could not pre-validate remote URL image dimensions");
        }
      }

      onChange(trimmedUrl);
      toast.success("Image URL set!");
    } catch {
      toast.error("Invalid Image URL", {
        description:
          "Could not verify this image link. Please ensure it points to a valid image file.",
      });
    } finally {
      setIsValidatingUrl(false);
    }
  };

  const handleRemove = () => {
    if (value) {
      deleteImage(value);
    }
    onChange("");
    setUrlInput("");
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <label className="text-xs font-semibold text-foreground">
              {label}
            </label>
            {recommendedDimensions && (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                <LuInfo className="size-3 text-primary shrink-0" />
                <span>{recommendedDimensions}</span>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsUrlMode(!isUrlMode)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0 whitespace-nowrap ml-auto"
          >
            <LuLink className="size-3" />
            <span>{isUrlMode ? "Upload File" : "Paste URL"}</span>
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
            disabled={isValidatingUrl}
            className="flex items-center gap-1 rounded-xl bg-primary px-3 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
          >
            {isValidatingUrl ? (
              <LuLoader className="size-3.5 animate-spin" />
            ) : (
              <LuCheck className="size-3.5" />
            )}
            <span>Apply</span>
          </button>
        </div>
      ) : (
        /* Mode 2: Drag & Drop / File Selector */
        <div>
          {value ? (
            /* Preview of Uploaded Image */
            <div className="relative flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs">
              <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-muted flex items-center justify-center">
                <img
                  src={getImageUrl(value) || value}
                  alt="Uploaded preview"
                  className="h-full w-full object-cover"
                  onError={handleImageError}
                />
              </div>
              <div className="flex flex-1 flex-col overflow-hidden">
                <span className="truncate text-xs font-semibold text-foreground">
                  Uploaded Image
                </span>
                {recommendedDimensions && (
                  <span className="text-[10px] text-muted-foreground truncate">
                    {recommendedDimensions}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleRemove}
                className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors cursor-pointer"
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
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleFileChange}
                disabled={isUploading}
                className="absolute inset-0 size-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              {isUploading ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <LuLoader className="size-7 animate-spin text-primary" />
                  <span className="text-xs font-semibold text-foreground">
                    Uploading image... {uploadProgress}%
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
                    <p className="text-xs font-semibold text-foreground">
                      {(() => {
                        if (!label) return "Click to upload image";
                        const lower = label.toLowerCase();
                        if (lower.includes("avatar") || lower.includes("profile")) {
                          return "Click to upload profile image";
                        }
                        if (lower.includes("cover") || lower.includes("banner")) {
                          return "Click to upload banner image";
                        }
                        if (lower.includes("logo")) {
                          return "Click to upload store logo";
                        }
                        if (lower.includes("icon")) {
                          return "Click to upload category icon";
                        }
                        return `Click to upload ${lower}`;
                      })()}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {recommendedDimensions ? (
                        <>
                          <strong className="text-foreground/80 font-semibold">
                            Recommended: {recommendedDimensions}
                          </strong>{" "}
                          · PNG, JPG, WEBP (Max 10MB)
                        </>
                      ) : (
                        "Supports PNG, JPG, WEBP (Max 10MB)"
                      )}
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
