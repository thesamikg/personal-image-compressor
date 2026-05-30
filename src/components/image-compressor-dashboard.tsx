"use client";

import { ShieldCheck } from "lucide-react";
import { BulkActions } from "@/components/bulk-actions";
import { ImageResultCard } from "@/components/image-result-card";
import { SettingsPanel } from "@/components/settings-panel";
import { ToastList } from "@/components/toast-list";
import { UploadDropzone } from "@/components/upload-dropzone";
import { useImageCompressor } from "@/hooks/use-image-compressor";
import { useToast } from "@/hooks/use-toast";

export function ImageCompressorDashboard() {
  const {
    addFiles,
    isCompressing,
    items,
    removeAll,
    settings,
    setSettings,
  } = useImageCompressor();
  const { dismissToast, showToast, toasts } = useToast();

  const handleFilesSelected = (files: FileList | File[]) => {
    const result = addFiles(files);

    if (result.addedCount > 0) {
      showToast({
        title: `${result.addedCount} image${result.addedCount === 1 ? "" : "s"} added.`,
        tone: "success",
      });
    }

    if (result.rejectedCount > 0) {
      showToast({
        title: `${result.rejectedCount} unsupported file${result.rejectedCount === 1 ? "" : "s"} skipped.`,
        tone: "error",
      });
    }
  };

  const completedCount = items.filter((item) => item.status === "done").length;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  return (
    <>
      <ToastList onDismiss={dismissToast} toasts={toasts} />
      <main className="min-h-screen bg-zinc-50 text-zinc-950">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <header className="flex flex-col gap-3 border-b border-zinc-200 pb-6">
            <div>
              <h1 className="text-3xl font-semibold tracking-normal text-zinc-950 sm:text-4xl">
                Personal Image Compressor
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-zinc-600 sm:text-base">
                Compress JPG, PNG, and WebP images directly in your browser.
                Files never leave your device.
              </p>
            </div>
            <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-medium text-teal-900">
              <ShieldCheck aria-hidden className="size-4" />
              Fully client-side processing
            </div>
          </header>

          <UploadDropzone onFilesSelected={handleFilesSelected} />

          <SettingsPanel onChange={setSettings} settings={settings} />

          {items.length > 0 ? (
            <section className="space-y-4" aria-label="Compression results">
              <BulkActions
                images={items}
                isCompressing={isCompressing}
                onDownloaded={() =>
                  showToast({
                    title: "Compressed images downloaded.",
                    tone: "success",
                  })
                }
                onRemoveAll={() => {
                  removeAll();
                  showToast({ title: "All images removed.", tone: "info" });
                }}
              />

              {isCompressing ? (
                <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-zinc-800">
                      Compressing images
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      {completedCount}/{items.length}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <ImageResultCard
                    image={item}
                    key={item.id}
                    onDownload={() =>
                      showToast({
                        title: `${item.file.name} downloaded.`,
                        tone: "success",
                      })
                    }
                  />
                ))}
              </div>
            </section>
          ) : (
            <section className="rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-base font-semibold text-zinc-950">
                No images added
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                Upload one image or a batch of images to preview compression
                results here.
              </p>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
