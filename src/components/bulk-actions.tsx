"use client";

import JSZip from "jszip";
import { useState } from "react";
import { Download, Loader2, Trash2 } from "lucide-react";
import { downloadBlob } from "@/lib/file-utils";
import { getUniqueZipName } from "@/lib/zip-utils";
import type { ImageItem } from "@/types/image-compressor";

interface BulkActionsProps {
  images: ImageItem[];
  isCompressing: boolean;
  onDownloaded: () => void;
  onError: (message: string) => void;
  onRemoveAll: () => void;
}

export function BulkActions({
  images,
  isCompressing,
  onDownloaded,
  onError,
  onRemoveAll,
}: BulkActionsProps) {
  const [isCreatingZip, setIsCreatingZip] = useState(false);
  const completedImages = images.filter(
    (image) => image.status === "done" && image.compressedBlob,
  );
  const canDownload =
    completedImages.length > 0 && !isCompressing && !isCreatingZip;

  const downloadAll = async () => {
    setIsCreatingZip(true);

    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();

      completedImages.forEach((image) => {
        if (image.compressedBlob && image.compressedName) {
          const uniqueName = getUniqueZipName(image.compressedName, usedNames);
          zip.file(uniqueName, image.compressedBlob);
        }
      });

      const blob = await zip.generateAsync({
        compression: "STORE",
        streamFiles: true,
        type: "blob",
      });
      downloadBlob(blob, "compressed-images.zip");
      onDownloaded();
    } catch {
      onError("The ZIP archive could not be created. Try downloading images individually.");
    } finally {
      setIsCreatingZip(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase text-[#2f80ed]">
          Compressed library
        </p>
        <p className="mt-1 text-2xl font-semibold text-[#101828]">
          {images.length} image{images.length === 1 ? "" : "s"} in this session
        </p>
        <p className="mt-1 text-sm text-[#667085]">
          {completedImages.length} optimized and ready
        </p>
      </div>

      <div className="flex gap-2">
        <button
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(16,24,40,0.14)] transition hover:-translate-y-0.5 hover:bg-[#1d2939] disabled:cursor-not-allowed disabled:bg-[#d0d5dd] disabled:shadow-none sm:flex-none"
          disabled={!canDownload}
          onClick={downloadAll}
          type="button"
        >
          {isCreatingZip ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : (
            <Download aria-hidden className="size-4" />
          )}
          {isCreatingZip ? "Creating ZIP" : "Download ZIP"}
        </button>
        <button
          className="inline-flex size-11 items-center justify-center rounded-lg border border-[#d0d5dd] bg-white text-[#667085] transition hover:border-[#fda29b] hover:bg-[#fff5f4] hover:text-[#d92d20] disabled:cursor-not-allowed disabled:text-[#d0d5dd]"
          disabled={images.length === 0}
          onClick={onRemoveAll}
          type="button"
        >
          <Trash2 aria-hidden className="size-4" />
          <span className="sr-only">Remove all</span>
        </button>
      </div>
    </div>
  );
}
