import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "user-uploads");

/**
 * GET /user-uploads/[filename]
 * Serves dynamically uploaded images in production Next.js standalone/Node server mode.
 * Next.js only maps static files in public/ at build time. This route handler ensures
 * any file uploaded at runtime to public/user-uploads/ is always served with 200 OK and cached.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    const safeFilename = path.basename(filename);
    const filePath = path.join(UPLOAD_DIR, safeFilename);

    if (!existsSync(filePath)) {
      return new NextResponse("Image not found", { status: 404 });
    }

    const fileBuffer = await readFile(filePath);

    // Determine content-type from file extension
    let contentType = "image/webp";
    const lowerName = safeFilename.toLowerCase();
    if (lowerName.endsWith(".png")) {
      contentType = "image/png";
    } else if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) {
      contentType = "image/jpeg";
    } else if (lowerName.endsWith(".svg")) {
      contentType = "image/svg+xml";
    } else if (lowerName.endsWith(".gif")) {
      contentType = "image/gif";
    } else if (lowerName.endsWith(".webp")) {
      contentType = "image/webp";
    }

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Error serving uploaded image:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
