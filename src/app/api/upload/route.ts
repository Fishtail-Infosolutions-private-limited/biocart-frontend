import { NextRequest, NextResponse } from "next/server";
import { writeFile, unlink, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import sharp from "sharp";

// Configure upload directory
const UPLOAD_DIR = path.join(process.cwd(), "public", "user-uploads");

/**
 * POST /api/upload
 * Accepts multipart/form-data with a "file" field.
 * Compresses and converts the image to WebP using sharp before saving to public/user-uploads.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided in request." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    // Ensure upload directory exists
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate safe unique filename
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const filename = `${uniqueSuffix}.webp`;
    const filePath = path.join(UPLOAD_DIR, filename);

    const originalSize = buffer.length;

    // Process & Compress image with Sharp:
    // 1. Auto-rotate based on EXIF orientation metadata
    // 2. Resize with a max bounding box of 1920x1920 (without enlarging smaller images)
    // 3. Apply advanced lossy WebP compression with maximum CPU effort (6) and smart chroma subsampling
    const processedBuffer = await sharp(buffer)
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 80, // Optimal quality-to-size ratio (recommended by Web.dev/Google Lighthouse)
        effort: 6, // Maximum compression effort (0-6) for smallest file size
        smartSubsample: true, // High quality chroma subsampling for text and sharp edges
      })
      .toBuffer();

    const compressedSize = processedBuffer.length;
    const compressionSavedPercent = Math.round(
      ((originalSize - compressedSize) / originalSize) * 100
    );

    await writeFile(filePath, processedBuffer);

    // Return the public URL path and compression stats
    const publicUrl = `/user-uploads/${filename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      format: "webp",
      originalSize,
      compressedSize,
      savedPercent: `${compressionSavedPercent}%`,
    });
  } catch (error: any) {
    console.error("Error processing image upload:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process and upload image." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/upload
 * Accepts JSON body: { url: string }
 * Deletes the specified file from public/user-uploads to keep storage clean.
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "A valid image URL is required." },
        { status: 400 }
      );
    }

    // Extract filename from URL (handles both relative "/user-uploads/xxx.webp" and absolute URLs)
    const match = url.match(/\/user-uploads\/([^/?#]+)/);
    if (!match) {
      // If it's not a local user-uploads URL (e.g. old external URL), simply return success
      return NextResponse.json({ success: true, message: "Non-local URL ignored." });
    }

    const filename = match[1];

    // Security check: prevent directory traversal
    const safeFilename = path.basename(filename);
    const filePath = path.join(UPLOAD_DIR, safeFilename);

    if (existsSync(filePath)) {
      await unlink(filePath);
      return NextResponse.json({ success: true, message: "Image deleted successfully." });
    }

    return NextResponse.json({ success: true, message: "File already removed." });
  } catch (error: any) {
    console.error("Error deleting image file:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete image file." },
      { status: 500 }
    );
  }
}
