import imageCompression from "browser-image-compression";
import type { CompressionSettings } from "@/types/image-compressor";
import { getCompressedFileName, getOutputMimeType } from "@/lib/file-utils";

interface CompressResult {
  blob: Blob;
  name: string;
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Compression cancelled.", "AbortError");
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }

        reject(new Error("Could not create image blob."));
      },
      mimeType,
      quality,
    );
  });
}

async function loadImage(file: File) {
  if ("createImageBitmap" in window) {
    const bitmap = await createImageBitmap(file);

    return {
      height: bitmap.height,
      source: bitmap,
      width: bitmap.width,
      close: () => bitmap.close(),
    };
  }

  const url = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("The image could not be decoded."));
      element.src = url;
    });

    return {
      height: image.naturalHeight,
      source: image,
      width: image.naturalWidth,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

async function resizeImage(
  file: File,
  settings: CompressionSettings,
  signal?: AbortSignal,
) {
  throwIfAborted(signal);
  const image = await loadImage(file);
  try {
    throwIfAborted(signal);
    const scale = Math.min(
      1,
      settings.maxWidth / image.width,
      settings.maxHeight / image.height,
    );
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const mimeType = getOutputMimeType(file, settings.outputFormat);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d", {
      alpha: mimeType !== "image/jpeg",
    });

    if (!context) {
      throw new Error("Canvas rendering is not available in this browser.");
    }

    if (mimeType === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }

    context.drawImage(image.source, 0, 0, width, height);
    throwIfAborted(signal);

    return canvasToBlob(canvas, mimeType, settings.quality);
  } finally {
    image.close();
  }
}

export async function compressImage(
  file: File,
  settings: CompressionSettings,
  signal?: AbortSignal,
): Promise<CompressResult> {
  const mimeType = getOutputMimeType(file, settings.outputFormat);
  const resizedBlob = await resizeImage(file, settings, signal);
  throwIfAborted(signal);
  const resizedFile = new File([resizedBlob], file.name, {
    type: mimeType,
    lastModified: file.lastModified,
  });

  const compressedFile = await imageCompression(resizedFile, {
    alwaysKeepResolution: true,
    fileType: mimeType,
    initialQuality: settings.quality,
    maxSizeMB: 1024,
    signal,
    useWebWorker: true,
  });

  return {
    blob: compressedFile,
    name: getCompressedFileName(file, mimeType),
  };
}
