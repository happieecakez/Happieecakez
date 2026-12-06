import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import * as mediaStore from "@/lib/data/mediaStore";
import { createAdminMedia } from "@/lib/data/mediaStore";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { MediaCategory } from "@/types/media";
import {
  validateUploadedImage,
  sanitizeStoragePath,
  MAX_MEDIA_FILE_SIZE,
} from "@/lib/security/storage";
import { recordAuditLog } from "@/lib/security/auditLog";
import { sanitizeString } from "@/lib/security/validation";
import {
  MediaCategorySchema,
  MediaUrlSchema,
  MEDIA_URL_MAX_JSON_BYTES,
  parsePaginationParams,
  readBoundedJson,
} from "@/lib/security/schemas";

const MAX_MULTIPART_ENVELOPE_BYTES = 6 * 1024 * 1024; // 6 MB for 5 MB file + form fields

export async function GET(req: NextRequest) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const parsedPage = parsePaginationParams(
    searchParams,
    mediaStore.DEFAULT_MEDIA_PAGE_SIZE ?? 50,
    mediaStore.MAX_MEDIA_PAGE_SIZE ?? 100
  );
  if (!parsedPage.ok) {
    return NextResponse.json({ error: parsedPage.error }, { status: 400 });
  }

  const category = searchParams.get("category") || undefined;
  const query = searchParams.get("q") || searchParams.get("search") || undefined;
  const sortBy = (searchParams.get("sortBy") as "newest" | "oldest" | "name" | "size") || undefined;

  if (typeof mediaStore.getAdminMediaPaginated === "function") {
    const result = await mediaStore.getAdminMediaPaginated({
      category,
      query,
      sortBy,
      page: parsedPage.data.page,
      limit: parsedPage.data.limit,
    });
    return NextResponse.json({
      success: true,
      items: result.items,
      media: result.items,
      pagination: result.pagination,
    });
  }

  const allMedia = await mediaStore.getAdminMedia({ category, query, sortBy });
  const paged = allMedia.slice(parsedPage.data.offset, parsedPage.data.offset + parsedPage.data.limit);
  return NextResponse.json({
    success: true,
    items: paged,
    media: paged,
    pagination: {
      page: parsedPage.data.page,
      limit: parsedPage.data.limit,
      total: allMedia.length,
      totalPages: Math.max(1, Math.ceil(allMedia.length / parsedPage.data.limit)),
      hasMore: parsedPage.data.offset + paged.length < allMedia.length,
    },
  });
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
      const contentLength = req.headers.get("content-length");
      if (contentLength) {
        const parsedLength = Number(contentLength);
        if (Number.isFinite(parsedLength) && parsedLength > MAX_MULTIPART_ENVELOPE_BYTES) {
          return NextResponse.json(
            { success: false, message: "Upload payload exceeds maximum allowed size." },
            { status: 413 }
          );
        }
      }

      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const rawCategory = (formData.get("category") as string | null) || "general";
      const parsedCategory = MediaCategorySchema.safeParse(rawCategory.trim());
      if (!parsedCategory.success) {
        return NextResponse.json(
          { success: false, message: "Invalid media category." },
          { status: 400 }
        );
      }
      const category: MediaCategory = parsedCategory.data;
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
          } else {
            console.error("[API Admin Media POST] Storage upload error:", uploadError.message);
          }
        } catch {
          console.error("[API Admin Media POST] Storage upload failed unexpectedly.");
        }
      }

      // In production, never persist Base64 data URIs in PostgreSQL when storage fails
      if (!publicUrl) {
        if (process.env.NODE_ENV === "production") {
          return NextResponse.json(
            {
              success: false,
              message: "Media storage service is temporarily unavailable. Please try again later.",
            },
            { status: 503 }
          );
        }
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
    const bodyResult = await readBoundedJson(req, MEDIA_URL_MAX_JSON_BYTES);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, message: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsedUrlPayload = MediaUrlSchema.safeParse(bodyResult.data);
    if (!parsedUrlPayload.success) {
      const firstIssue = parsedUrlPayload.error.issues[0]?.message || "Invalid image URL payload.";
      return NextResponse.json(
        { success: false, message: firstIssue },
        { status: 400 }
      );
    }

    const { url: cleanUrl, fileName, category, altText, title } = parsedUrlPayload.data;

    const newMedia = await createAdminMedia({
      fileName: sanitizeString(fileName),
      publicUrl: cleanUrl,
      category,
      altText: sanitizeString(altText),
      title: sanitizeString(title),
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

