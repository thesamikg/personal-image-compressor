import type { OutputFormat } from "@/types/image-compressor";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_SIZE_BYTES = 40 * 1024 * 1024;
export const MAX_BATCH_SIZE_BYTES = 200 * 1024 * 1024;
export const MAX_IMAGE_COUNT = 100;
export const MAX_IMAGE_DIMENSION = 8192;

export function isSupportedImage(file: File) {
  return ACCEPTED_IMAGE_TYPES.includes(file.type);
}

export async function hasValidImageSignature(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (file.type === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (file.type === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (file.type === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  return false;
}

export function sanitizeDimension(value: number) {
  if (!Number.isFinite(value)) {
    return 1;
  }

  return Math.min(MAX_IMAGE_DIMENSION, Math.max(1, Math.round(value)));
}

export function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const sizeIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** sizeIndex;

  return `${value >= 10 || sizeIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[sizeIndex]}`;
}

export function getOutputMimeType(file: File, outputFormat: OutputFormat) {
  return outputFormat === "original" ? file.type : outputFormat;
}

export function getCompressedFileName(file: File, mimeType: string) {
  const extension =
    mimeType === "image/jpeg"
      ? "jpg"
      : mimeType === "image/png"
        ? "png"
        : mimeType === "image/webp"
          ? "webp"
          : file.name.split(".").pop() || "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "");

  return `${baseName}-compressed.${extension}`;
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
