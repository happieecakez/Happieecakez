export type MediaCategory =
  | "logo"
  | "hero"
  | "product"
  | "products"
  | "offer"
  | "offers"
  | "instagram"
  | "homepage"
  | "about"
  | "branding"
  | "general"
  | "other";

export interface MediaItem {
  id: string;
  fileName: string;
  storagePath: string;
  publicUrl: string;
  url: string;
  altText: string;
  title: string;
  category: MediaCategory;
  fileSize: number;
  size: number;
  mimeType: string;
  format: string;
  width?: number;
  height?: number;
  createdAt: string;
  updatedAt: string;
  uploadedAt: string;
}

export interface MediaUsage {
  entityType?: "hero" | "homepage_section" | "product" | "offer" | "settings";
  entityName?: string;
  entityId?: string;
  field?: string;
  type?: string;
  referenceName?: string;
}

export interface CreateMediaInput {
  fileName: string;
  storagePath?: string;
  publicUrl: string;
  altText?: string;
  title?: string;
  category?: MediaCategory;
  fileSize?: number;
  mimeType?: string;
  width?: number;
  height?: number;
}

export interface UpdateMediaInput {
  altText?: string;
  title?: string;
  category?: MediaCategory;
}
