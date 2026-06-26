"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { ArrowUpRight, ImagePlus, Layers3, Upload } from "lucide-react";

interface UploadDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void | Promise<void>;
}

export function UploadDropzone({ onFilesSelected }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (files && files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
    event.target.value = "";
  };

  return (
    <section
      aria-label="Upload images"
      className={`group relative flex min-h-[340px] overflow-hidden rounded-[28px] border p-6 transition duration-300 sm:min-h-[400px] sm:p-10 lg:min-h-[460px] ${
        isDragging
          ? "border-[#2f80ed] bg-[#eaf4ff] shadow-[0_24px_70px_rgba(47,128,237,0.18)]"
          : "border-[#dbe4ee] bg-[#edf7ff] shadow-[0_24px_70px_rgba(16,24,40,0.08)] hover:border-[#b9d7f4]"
      }`}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsDragging(false);
        }
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[#fff5ed]" />
      <div className="pointer-events-none absolute -right-20 -top-16 size-64 rounded-full bg-white/55 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-[12%] h-28 w-48 rotate-[-8deg] rounded-[28px] border border-white/70 bg-white/35 shadow-[0_18px_40px_rgba(16,24,40,0.06)]" />
      <div className="pointer-events-none absolute bottom-20 right-[9%] h-32 w-52 rotate-[7deg] rounded-[28px] border border-white/70 bg-white/45 shadow-[0_18px_40px_rgba(16,24,40,0.06)]" />
      <input
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        multiple
        onChange={handleInputChange}
        ref={inputRef}
        type="file"
      />
      <div className="relative z-10 m-auto flex max-w-xl flex-col items-center text-center">
        <div className="mb-6 flex size-16 items-center justify-center rounded-lg border border-white bg-white/80 text-[#2f80ed] shadow-[0_12px_30px_rgba(47,128,237,0.15)] backdrop-blur">
          {isDragging ? (
            <Layers3 aria-hidden className="size-7 animate-soft-pulse" />
          ) : (
            <ImagePlus aria-hidden className="size-7" />
          )}
        </div>
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase text-[#2f80ed]">
            Private browser workspace
          </p>
          <h2 className="text-3xl font-semibold text-[#101828] sm:text-4xl">
            {isDragging ? "Release to add images" : "Bring your images in"}
          </h2>
          <p className="mx-auto max-w-md text-sm leading-6 text-[#667085] sm:text-base">
            Drop a batch anywhere in this workspace, or browse your device.
            Nothing is uploaded.
          </p>
        </div>
        <button
          className="mt-7 inline-flex h-12 items-center gap-3 rounded-lg bg-[#101828] px-5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(16,24,40,0.18)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1d2939] hover:shadow-[0_16px_30px_rgba(16,24,40,0.22)] focus:outline-none focus:ring-2 focus:ring-[#2f80ed] focus:ring-offset-2"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <Upload aria-hidden className="size-4" />
          Browse images
          <ArrowUpRight aria-hidden className="size-4 text-white/60" />
        </button>
        <p className="mt-4 text-xs text-[#98a2b3]">
          JPG, PNG or WebP · up to 100 images
        </p>
      </div>
    </section>
  );
}
