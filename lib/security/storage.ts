import crypto from 'crypto';
import path from 'path';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  sanitizedFilename?: string;
  detectedMime?: string;
  detectedMimeType?: string;
  extension?: string;
}

// 5MB maximum file size limit
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_MEDIA_FILE_SIZE = MAX_FILE_SIZE_BYTES;

// Permitted MIME types and extensions
export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

/**
 * Validates file magic bytes (signatures) to ensure the uploaded file
 * actually matches an authorized image type and is not an executable or script disguised with an image extension.
 */
export function validateImageMagicBytes(buffer: Buffer): { valid: boolean; mimeType?: string; ext?: string } {
  if (buffer.length < 12) {
    return { valid: false };
  }

  // JPEG: Starts with FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mimeType: 'image/jpeg', ext: '.jpg' };
  }

  // PNG: Starts with 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { valid: true, mimeType: 'image/png', ext: '.png' };
  }

  // GIF: Starts with GIF87a or GIF89a (47 49 46 38 37/39 61)
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return { valid: true, mimeType: 'image/gif', ext: '.gif' };
  }

  // WEBP: Starts with RIFF (52 49 46 46) ... WEBP (57 45 42 50)
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { valid: true, mimeType: 'image/webp', ext: '.webp' };
  }

  return { valid: false };
}

/**
 * Clean and sanitize a storage filename or path to avoid directory traversal
 */
export function sanitizeStoragePath(categoryOrPath: string, filename?: string, ext?: string): string {
  if (filename) {
    const safeCategory = categoryOrPath.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    const safeExt = ext ? (ext.startsWith('.') ? ext : `.${ext}`) : path.extname(filename).toLowerCase() || '.jpg';
    return `${safeCategory}/${crypto.randomUUID()}${safeExt}`;
  }
  const cleanBase = path.basename(categoryOrPath);
  return cleanBase.replace(/[^a-zA-Z0-9._-]/g, '_');
}

/**
 * Validate an uploaded file for security (size, extension, path traversal, magic bytes)
 * Generates an unguessable UUID filename to prevent collisions and directory traversal attacks.
 */
export function validateUploadedImage(
  buffer: Buffer,
  declaredMime?: string,
  fileSize?: number
): FileValidationResult {
  const size = fileSize !== undefined ? fileSize : buffer.length;

  // 1. Size check
  if (size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds maximum allowed size of 5MB (${(size / (1024 * 1024)).toFixed(2)}MB uploaded).`,
    };
  }

  // 2. Magic-byte signature verification
  const magicCheck = validateImageMagicBytes(buffer);
  if (!magicCheck.valid || !magicCheck.mimeType || !magicCheck.ext) {
    return {
      valid: false,
      error: 'File content does not match a valid authorized image format (JPEG, PNG, WEBP, GIF). Disguised or executable files are rejected.',
    };
  }

  const safeExt = magicCheck.ext;
  const sanitizedFilename = `${crypto.randomUUID()}${safeExt}`;

  return {
    valid: true,
    sanitizedFilename,
    detectedMime: magicCheck.mimeType,
    detectedMimeType: magicCheck.mimeType,
    extension: safeExt,
  };
}

export const validateAndSanitizeUpload = (originalFilename: string, buffer: Buffer) =>
  validateUploadedImage(buffer, undefined, buffer.length);
