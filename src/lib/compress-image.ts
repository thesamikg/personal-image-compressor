import imageCompression from "browser-image-compression";
import type { CompressionSettings } from "@/types/image-compressor";
import { getCompressedFileName, getOutputMimeType } from "@/lib/file-utils";

interface CompressResult {
  blob: Blob;
  height: number;
  name: string;
  width: number;
}

interface ResizeResult {
  blob: Blob;
  height: number;
  width: number;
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

export function getConstrainedDimensions(
  sourceWidth: number,
  sourceHeight: number,
  maxWidth: number,
  maxHeight: number,
) {
  const scale = Math.min(1, maxWidth / sourceWidth, maxHeight / sourceHeight);

  return {
    height: Math.max(1, Math.round(sourceHeight * scale)),
    width: Math.max(1, Math.round(sourceWidth * scale)),
  };
}

async function resizeImage(
  file: File,
  settings: CompressionSettings,
  signal?: AbortSignal,
): Promise<ResizeResult> {
  throwIfAborted(signal);
  const image = await loadImage(file);
  try {
    throwIfAborted(signal);
    const { height, width } = getConstrainedDimensions(
      image.width,
      image.height,
      settings.maxWidth,
      settings.maxHeight,
    );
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

    return {
      blob: await canvasToBlob(canvas, mimeType, settings.quality),
      height,
      width,
    };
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
  const resizedImage = await resizeImage(file, settings, signal);
  throwIfAborted(signal);
  const resizedFile = new File([resizedImage.blob], file.name, {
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
    height: resizedImage.height,
    name: getCompressedFileName(file, mimeType),
    width: resizedImage.width,
  };
}
