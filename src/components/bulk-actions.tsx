"use client";

import JSZip from "jszip";
import { Download, Trash2 } from "lucide-react";
import { downloadBlob } from "@/lib/file-utils";
import type { ImageItem } from "@/types/image-compressor";

interface BulkActionsProps {
  images: ImageItem[];
  isCompressing: boolean;
  onDownloaded: () => void;
  onRemoveAll: () => void;
}

export function BulkActions({
  images,
  isCompressing,
  onDownloaded,
  onRemoveAll,
}: BulkActionsProps) {
  const completedImages = images.filter(
    (image) => image.status === "done" && image.compressedBlob,
  );
  const canDownload = completedImages.length > 0 && !isCompressing;

  const downloadAll = async () => {
    const zip = new JSZip();
    const usedNames = new Set<string>();

    completedImages.forEach((image) => {
      if (image.compressedBlob && image.compressedName) {
        const uniqueName = getUniqueZipName(image.compressedName, usedNames);
        zip.file(uniqueName, image.compressedBlob);
      }
    });

    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, "compressed-images.zip");
    onDownloaded();
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-zinc-950">
          {images.length} image{images.length === 1 ? "" : "s"} loaded
        </p>
        <p className="text-xs text-zinc-500">
          {completedImages.length} ready for download
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
          disabled={!canDownload}
          onClick={downloadAll}
          type="button"
        >
          <Download aria-hidden className="size-4" />
          Download ZIP
        </button>
        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:text-zinc-400"
          disabled={images.length === 0}
          onClick={onRemoveAll}
          type="button"
        >
          <Trash2 aria-hidden className="size-4" />
          Remove all
        </button>
      </div>
    </div>
  );
}

function getUniqueZipName(fileName: string, usedNames: Set<string>) {
  if (!usedNames.has(fileName)) {
    usedNames.add(fileName);
    return fileName;
  }

  const extensionIndex = fileName.lastIndexOf(".");
  const baseName =
    extensionIndex > 0 ? fileName.slice(0, extensionIndex) : fileName;
  const extension = extensionIndex > 0 ? fileName.slice(extensionIndex) : "";
  let counter = 2;
  let candidate = `${baseName}-${counter}${extension}`;

  while (usedNames.has(candidate)) {
    counter += 1;
    candidate = `${baseName}-${counter}${extension}`;
  }

  usedNames.add(candidate);
  return candidate;
}
