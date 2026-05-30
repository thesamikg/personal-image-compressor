"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { ImagePlus, Upload } from "lucide-react";

interface UploadDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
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
      className={`rounded-xl border border-dashed p-6 transition sm:p-8 ${
        isDragging
          ? "border-teal-500 bg-teal-50"
          : "border-zinc-300 bg-white hover:border-zinc-400"
      }`}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setIsDragging(false);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <input
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        multiple
        onChange={handleInputChange}
        ref={inputRef}
        type="file"
      />
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
          <ImagePlus aria-hidden className="size-7" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-950">
            Drop images here
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            JPG, JPEG, PNG, and WebP files are compressed locally in your
            browser.
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <Upload aria-hidden className="size-4" />
          Upload images
        </button>
      </div>
    </section>
  );
}
