"use client";

import Image from "next/image";
import { Download, Loader2, Trash2, TriangleAlert } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/file-utils";
import type { ImageItem } from "@/types/image-compressor";

interface ImageResultCardProps {
  image: ImageItem;
  onDownload: () => void;
  onRemove: () => void;
}

export function ImageResultCard({
  image,
  onDownload,
  onRemove,
}: ImageResultCardProps) {
  const canDownload = image.status === "done" && image.compressedBlob;
  const dimensions =
    image.compressedWidth && image.compressedHeight
      ? `${image.compressedWidth} x ${image.compressedHeight}`
      : "...";

  const handleDownload = () => {
    if (!image.compressedBlob || !image.compressedName) {
      return;
    }

    downloadBlob(image.compressedBlob, image.compressedName);
    onDownload();
  };

  return (
    <article className="group overflow-hidden rounded-lg border border-[#e4e7ec] bg-white shadow-[0_12px_35px_rgba(16,24,40,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(16,24,40,0.1)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#f2f4f7]">
        <Image
          alt={`Preview of ${image.file.name}`}
          className="object-cover transition duration-500 group-hover:scale-[1.025]"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          src={image.originalUrl}
          unoptimized
        />
        {image.status === "compressing" || image.status === "queued" ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
            <Loader2
              aria-label="Compressing"
              className="size-7 animate-spin text-[#2f80ed]"
            />
          </div>
        ) : null}
        <button
          aria-label={`Remove ${image.file.name}`}
          className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-lg border border-white/60 bg-white/85 text-[#667085] opacity-100 shadow-sm backdrop-blur transition hover:bg-white hover:text-[#d92d20] focus:outline-none focus:ring-2 focus:ring-[#2f80ed] sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
          onClick={onRemove}
          title="Remove image"
          type="button"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <h3 className="truncate text-sm font-semibold text-[#101828]">
            {image.file.name}
          </h3>
          <p className="mt-1 text-xs text-[#98a2b3]">
            {image.file.type.replace("image/", "").toUpperCase()}
          </p>
        </div>

        {image.status === "error" ? (
          <div className="flex gap-2 rounded-lg border border-[#fecdca] bg-[#fff5f4] p-3 text-sm text-[#912018]">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>{image.error || "Compression failed."}</p>
          </div>
        ) : (
          <dl className="grid grid-cols-4 divide-x divide-[#eaecf0] text-sm">
            <div>
              <dt className="text-[11px] text-[#98a2b3]">Original</dt>
              <dd className="mt-1 font-mono text-xs font-medium text-[#344054]">
                {formatBytes(image.file.size)}
              </dd>
            </div>
            <div className="pl-3">
              <dt className="text-[11px] text-[#98a2b3]">Pixels</dt>
              <dd className="mt-1 font-mono text-xs font-medium text-[#344054]">
                {dimensions}
              </dd>
            </div>
            <div className="pl-3">
              <dt className="text-[11px] text-[#98a2b3]">New size</dt>
              <dd className="mt-1 font-mono text-xs font-medium text-[#344054]">
                {image.compressedBlob
                  ? formatBytes(image.compressedBlob.size)
                  : "..."}
              </dd>
            </div>
            <div className="pl-3">
              <dt className="text-[11px] text-[#98a2b3]">Saved</dt>
              <dd className="mt-1 font-mono text-xs font-semibold text-[#087443]">
                {typeof image.reduction === "number"
                  ? `${image.reduction}%`
                  : "..."}
              </dd>
            </div>
          </dl>
        )}

        <button
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#101828] px-4 text-sm font-semibold text-white transition hover:bg-[#1d2939] disabled:cursor-not-allowed disabled:bg-[#eaecf0] disabled:text-[#98a2b3]"
          disabled={!canDownload}
          onClick={handleDownload}
          type="button"
        >
          <Download aria-hidden className="size-4" />
          Download
        </button>
      </div>
    </article>
  );
}
