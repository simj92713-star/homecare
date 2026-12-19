export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const MAX_PHOTOS_PER_INQUIRY = 10;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "heif",
]);

export function photoRejectionReason(file: {
  type: string;
  name: string;
  size: number;
}) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const typeAllowed = ALLOWED_TYPES.has(file.type);
  const extensionAllowed = ALLOWED_EXTENSIONS.has(extension);
  if (!typeAllowed && !extensionAllowed) {
    return "JPEG, PNG, WebP, HEIC 파일만 첨부할 수 있습니다.";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return "사진 한 장은 10MB 이하여야 합니다.";
  }
  if (file.size <= 0) {
    return "빈 파일은 첨부할 수 없습니다.";
  }
  return null;
}

export function contentTypeFor(file: { type: string; name: string }) {
  if (ALLOWED_TYPES.has(file.type)) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "heic") return "image/heic";
  if (extension === "heif") return "image/heif";
  return "application/octet-stream";
}
