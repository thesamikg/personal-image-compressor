import imageCompression from "browser-image-compression";
import type { CompressionSettings } from "@/types/image-compressor";
import { getCompressedFileName, getOutputMimeType } from "@/lib/file-utils";

interface CompressResult {
  blob: Blob;
  name: string;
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

async function resizeImage(file: File, settings: CompressionSettings) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    settings.maxWidth / bitmap.width,
    settings.maxHeight / bitmap.height,
  );
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const mimeType = getOutputMimeType(file, settings.outputFormat);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", {
    alpha: mimeType !== "image/jpeg",
  });

  if (!context) {
    bitmap.close();
    throw new Error("Canvas rendering is not available in this browser.");
  }

  if (mimeType === "image/jpeg") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvasToBlob(canvas, mimeType, settings.quality);
}

export async function compressImage(
  file: File,
  settings: CompressionSettings,
): Promise<CompressResult> {
  const mimeType = getOutputMimeType(file, settings.outputFormat);
  const resizedBlob = await resizeImage(file, settings);
  const resizedFile = new File([resizedBlob], file.name, {
    type: mimeType,
    lastModified: file.lastModified,
  });

  const compressedFile = await imageCompression(resizedFile, {
    alwaysKeepResolution: true,
    fileType: mimeType,
    initialQuality: settings.quality,
    maxSizeMB: 1024,
    useWebWorker: true,
  });

  return {
    blob: compressedFile,
    name: getCompressedFileName(file, mimeType),
  };
}
