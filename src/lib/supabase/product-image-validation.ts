export const MAX_PRODUCT_IMAGE_BYTES = 900 * 1024;
export const PRODUCT_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

const allowedTypes = new Set(PRODUCT_IMAGE_ACCEPT.split(","));

export function validateProductImage(
  file: Pick<File, "size" | "type"> | null,
): "missing" | "too-large" | "unsupported-format" | null {
  if (!file || file.size === 0) return "missing";
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) return "too-large";
  if (!allowedTypes.has(file.type)) return "unsupported-format";
  return null;
}
