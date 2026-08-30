import axios from "axios";

/**
 * Uploads an image file to the local Next.js /api/upload endpoint,
 * where it is processed with Sharp (compressed and converted to WebP)
 * and stored in public/user-uploads/.
 */
export async function uploadImage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post<{
    success: boolean;
    url: string;
    error?: string;
  }>("/api/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percent);
      }
    },
  });

  if (response.data && response.data.url) {
    return response.data.url;
  }

  throw new Error(response.data.error || "Failed to upload image.");
}

/**
 * Deletes an image file from the public/user-uploads/ directory
 * when a user deletes or replaces an image.
 */
export async function deleteImage(url: string): Promise<boolean> {
  if (!url || !url.includes("/user-uploads/")) {
    return true; // Not a local upload file, skip
  }

  try {
    const response = await axios.delete<{ success: boolean }>("/api/upload", {
      data: { url },
    });
    return response.data.success;
  } catch (err) {
    console.warn("Failed to delete old image from storage:", err);
    return false;
  }
}
