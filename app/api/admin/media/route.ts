import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getAdminMedia, createAdminMedia } from "@/lib/data/mediaStore";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { MediaCategory } from "@/types/media";
import {
  validateUploadedImage,
  sanitizeStoragePath,
  MAX_MEDIA_FILE_SIZE,
} from "@/lib/security/storage";
import { recordAuditLog } from "@/lib/security/auditLog";
import { sanitizeString } from "@/lib/security/validation";

export async function GET(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const query = searchParams.get("q") || searchParams.get("search") || undefined;
  const sortBy = (searchParams.get("sortBy") as "newest" | "oldest" | "name" | "size") || undefined;

  const media = await getAdminMedia({ category, query, sortBy });
  return NextResponse.json({ success: true, items: media, media });
}

export async function POST(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") || "";

    // 1. Multipart Form-Data (Direct File Upload)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const category = (formData.get("category") as MediaCategory) || "general";
      const altText = sanitizeString((formData.get("altText") as string) || "");
      const title = sanitizeString((formData.get("title") as string) || "");

      if (!file) {
        return NextResponse.json(
          { success: false, message: "No file was uploaded." },
          { status: 400 }
        );
      }

      // Check file size limit
      if (file.size > MAX_MEDIA_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Image is too large. Maximum allowed size is 5 MB.",
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      // Magic byte buffer validation + MIME inspection
      const validation = validateUploadedImage(buffer, file.type, file.size);
      if (!validation.valid || !validation.detectedMime || !validation.extension) {
        return NextResponse.json(
          {
            success: false,
            message: validation.error || "Invalid image file format.",
          },
          { status: 400 }
        );
      }

      // Safe UUID filename and path traversal prevention
      const storagePath = sanitizeStoragePath(category, file.name, validation.extension);
      let publicUrl = "";

      // Try Supabase Storage if configured
      const supabaseAdmin = getSupabaseServerClient();
      if (supabaseAdmin) {
        try {
          const { error: uploadError } = await supabaseAdmin.storage
            .from("happiee-media")
            .upload(storagePath, buffer, {
              contentType: validation.detectedMime,
              upsert: true,
            });

          if (!uploadError) {
            const { data: publicData } = supabaseAdmin.storage
              .from("happiee-media")
              .getPublicUrl(storagePath);
            if (publicData?.publicUrl) {
              publicUrl = publicData.publicUrl;
            }
          }
        } catch {
          // Fall through to Base64 data URL fallback
        }
      }

      // Fallback: Base64 Data URL
      if (!publicUrl) {
        publicUrl = `data:${validation.detectedMime};base64,${buffer.toString("base64")}`;
      }

      const newMedia = await createAdminMedia({
        fileName: sanitizeString(file.name),
        storagePath,
        publicUrl,
        altText,
        title,
        category,
        fileSize: file.size,
        mimeType: validation.detectedMime,
      });

      await recordAuditLog({
        action: "media_uploaded",
        resourceType: "media",
        resourceId: newMedia.id,
        details: { fileName: file.name, category, size: file.size },
      });

      return NextResponse.json(
        { success: true, message: "Uploaded successfully.", media: newMedia, item: newMedia },
        { status: 201 }
      );
    }

    // 2. JSON Body (Add by URL)
    const body = await req.json();
    const { url, fileName, category, altText, title } = body;

    if (!url || !fileName) {
      return NextResponse.json(
        { success: false, message: "Both url and fileName are required." },
        { status: 400 }
      );
    }

    const cleanUrl = String(url).trim();
    if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://") && !cleanUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { success: false, message: "Invalid image URL format." },
        { status: 400 }
      );
    }

    const newMedia = await createAdminMedia({
      fileName: sanitizeString(String(fileName)),
      publicUrl: cleanUrl,
      category: category || "other",
      altText: sanitizeString(String(altText || "")),
      title: sanitizeString(String(title || "")),
    });

    await recordAuditLog({
      action: "media_added_url",
      resourceType: "media",
      resourceId: newMedia.id,
      details: { fileName, category },
    });

    return NextResponse.json(
      { success: true, message: "Uploaded successfully.", media: newMedia, item: newMedia },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API Admin Media POST]", err);
    return NextResponse.json(
      { success: false, message: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}

