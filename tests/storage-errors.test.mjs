import assert from "node:assert/strict";
import test from "node:test";
import { getStorageUploadErrorMessage } from "../src/lib/supabase/storage-errors.ts";
import { MAX_PRODUCT_IMAGE_BYTES, validateProductImage } from "../src/lib/supabase/product-image-validation.ts";

test("maps expired authentication to a sign-in instruction", () => {
  assert.match(
    getStorageUploadErrorMessage({ statusCode: "401", message: "Invalid JWT" }, "photo"),
    /sessão expirou/i,
  );
});

test("maps storage policy rejection to restaurant access guidance", () => {
  assert.match(
    getStorageUploadErrorMessage({ statusCode: "403", message: "new row violates row-level security policy" }, "photo"),
    /permissão.*restaurante/i,
  );
});

test("maps missing buckets, size limits, MIME rejection, invalid paths, and network failures", () => {
  assert.match(getStorageUploadErrorMessage({ statusCode: "404", message: "Bucket not found" }, "photo"), /armazenamento.*não está disponível/i);
  assert.match(getStorageUploadErrorMessage({ statusCode: "413", message: "Payload too large" }, "photo"), /limite de tamanho/i);
  assert.match(getStorageUploadErrorMessage({ statusCode: "413", message: "Payload too large" }, "model"), /modelo 3D.*limite/i);
  assert.match(getStorageUploadErrorMessage({ statusCode: "415", message: "Invalid MIME type" }, "photo"), /não aceita o formato/i);
  assert.match(getStorageUploadErrorMessage({ statusCode: "415", message: "Invalid MIME type" }, "model"), /GLB/i);
  assert.match(getStorageUploadErrorMessage({ statusCode: "400", message: "Invalid object key" }, "photo"), /destino do arquivo/i);
  assert.match(getStorageUploadErrorMessage(new TypeError("fetch failed"), "model"), /conexão.*falhou/i);
});

test("keeps raw storage diagnostics out of the user-facing message", () => {
  const message = getStorageUploadErrorMessage({
    statusCode: "500",
    message: "private project URL and storage trace details",
  }, "model");

  assert.match(message, /modelo 3D do prato/i);
  assert.doesNotMatch(message, /private project URL|storage trace details/i);
});

test("accepts JPEG, PNG, and WebP up to 900 KB and rejects oversized or unsupported images", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"]) {
    assert.equal(validateProductImage({ type, size: MAX_PRODUCT_IMAGE_BYTES }), null);
  }
  assert.equal(validateProductImage({ type: "image/jpeg", size: MAX_PRODUCT_IMAGE_BYTES + 1 }), "too-large");
  assert.equal(validateProductImage({ type: "image/gif", size: 10 }), "unsupported-format");
  assert.equal(validateProductImage(null), "missing");
});
