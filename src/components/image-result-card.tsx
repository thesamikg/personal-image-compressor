"use client";

import Image from "next/image";
import { Download, Loader2, TriangleAlert } from "lucide-react";
import { downloadBlob, formatBytes } from "@/lib/file-utils";
import type { ImageItem } from "@/types/image-compressor";

interface ImageResultCardProps {
  image: ImageItem;
  onDownload: () => void;
}

export function ImageResultCard({ image, onDownload }: ImageResultCardProps) {
  const canDownload = image.status === "done" && image.compressedBlob;

  const handleDownload = () => {
    if (!image.compressedBlob || !image.compressedName) {
      return;
    }

    downloadBlob(image.compressedBlob, image.compressedName);
    onDownload();
  };

  return (
    <article className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="relative aspect-[4/3] bg-zinc-100">
        <Image
          alt={`Preview of ${image.file.name}`}
          className="object-cover"
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          src={image.originalUrl}
          unoptimized
        />
        {image.status === "compressing" || image.status === "queued" ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/75">
            <Loader2
              aria-label="Compressing"
              className="size-7 animate-spin text-teal-700"
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-4 p-4">
        <div>
          <h3 className="truncate text-sm font-semibold text-zinc-950">
            {image.file.name}
          </h3>
          <p className="mt-1 text-xs text-zinc-500">{image.file.type}</p>
        </div>

        {image.status === "error" ? (
          <div className="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p>{image.error || "Compression failed."}</p>
          </div>
        ) : (
          <dl className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <dt className="text-xs text-zinc-500">Original</dt>
              <dd className="mt-1 font-mono text-zinc-950">
                {formatBytes(image.file.size)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500">Compressed</dt>
              <dd className="mt-1 font-mono text-zinc-950">
                {image.compressedBlob
                  ? formatBytes(image.compressedBlob.size)
                  : "..."}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-500">Reduced</dt>
              <dd className="mt-1 font-mono text-zinc-950">
                {typeof image.reduction === "number"
                  ? `${image.reduction}%`
                  : "..."}
              </dd>
            </div>
          </dl>
        )}

        <button
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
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
