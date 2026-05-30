import type { OutputFormat } from "@/types/image-compressor";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const FORMAT_EXTENSIONS: Record<Exclude<OutputFormat, "original">, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function isSupportedImage(file: File) {
  return ACCEPTED_IMAGE_TYPES.includes(file.type);
}

export function formatBytes(bytes: number) {
  if (bytes === 0) {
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

export function getFormatLabel(format: OutputFormat) {
  if (format === "original") {
    return "Original";
  }

  return FORMAT_EXTENSIONS[format].toUpperCase();
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
