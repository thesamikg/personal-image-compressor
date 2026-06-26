"use client";

import { ImageIcon, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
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
    removeItem,
    settings,
    setSettings,
  } = useImageCompressor();
  const { dismissToast, showToast, toasts } = useToast();

  const handleFilesSelected = async (files: FileList | File[]) => {
    const result = await addFiles(files);

    if (result.addedCount > 0) {
      showToast({
        title: `${result.addedCount} image${result.addedCount === 1 ? "" : "s"} added.`,
        tone: "success",
      });
    }

    if (result.errors.length > 0) {
      showToast({
        title:
          result.errors.length === 1
            ? result.errors[0]
            : `${result.rejectedCount} files skipped. ${result.errors[0]}`,
        tone: "error",
      });
    }
  };

  const processedCount = items.filter(
    (item) => item.status === "done" || item.status === "error",
  ).length;
  const progress = items.length > 0 ? (processedCount / items.length) * 100 : 0;

  return (
    <>
      <ToastList onDismiss={dismissToast} toasts={toasts} />
      <main className="min-h-screen bg-[#f5f7fb] text-[#101828]">
        <div className="mx-auto w-full max-w-[1480px] px-4 pb-14 pt-5 sm:px-6 lg:px-8">
          <header className="mb-6 flex items-center justify-between rounded-lg border border-white/80 bg-white/75 px-4 py-3 shadow-[0_10px_35px_rgba(16,24,40,0.05)] backdrop-blur sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#101828] text-white shadow-[0_8px_18px_rgba(16,24,40,0.18)]">
                <ImageIcon aria-hidden className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#101828] sm:text-base">
                  Personal Image Compressor
                </p>
                <p className="hidden text-xs text-[#98a2b3] sm:block">
                  Your private image workspace
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#eefbf6] px-3 py-2 text-xs font-semibold text-[#087443]">
              <LockKeyhole aria-hidden className="size-3.5" />
              <span className="hidden sm:inline">Files stay on device</span>
              <span className="sm:hidden">Private</span>
            </div>
          </header>

          <section
            className="animate-fade-up flex flex-col pb-10 pt-[12vh] sm:pt-[18vh] lg:pt-[21vh]"
            aria-labelledby="upload-heading"
          >
            <div className="mx-auto mb-6 max-w-2xl px-1 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-lg bg-[#eaf4ff] px-2.5 py-1.5 text-xs font-semibold text-[#2f80ed]">
                <Sparkles aria-hidden className="size-3.5" />
                Smart compression
              </div>
              <h1
                className="text-3xl font-semibold leading-tight text-[#101828] sm:text-4xl"
                id="upload-heading"
              >
                Smaller images, same visual impact.
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#667085]">
                Fine-tune quality and dimensions while every image stays
                completely private in your browser.
              </p>
            </div>

            <div className="mx-auto w-full max-w-5xl">
              <UploadDropzone onFilesSelected={handleFilesSelected} />
            </div>
          </section>

          {items.length > 0 ? (
            <section
              className="animate-fade-up mx-auto w-full max-w-6xl space-y-6 border-t border-[#e4e7ec] pt-10"
              aria-label="Compression results"
            >
              <BulkActions
                images={items}
                isCompressing={isCompressing}
                onDownloaded={() =>
                  showToast({
                    title: "Compressed images downloaded.",
                    tone: "success",
                  })
                }
                onError={(message) =>
                  showToast({
                    title: message,
                    tone: "error",
                  })
                }
                onRemoveAll={() => {
                  removeAll();
                  showToast({ title: "All images removed.", tone: "info" });
                }}
              />

              {isCompressing ? (
                <div className="rounded-lg border border-[#dbeafe] bg-[#f4f9ff] p-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#344054]">
                      Optimizing your images
                    </span>
                    <span className="font-mono text-xs text-[#667085]">
                      {processedCount}/{items.length}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#dbeafe]">
                    <div
                      aria-label="Compression progress"
                      aria-valuemax={items.length}
                      aria-valuemin={0}
                      aria-valuenow={processedCount}
                      className="h-full rounded-full bg-[#2f80ed] transition-all duration-300"
                      role="progressbar"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <ImageResultCard
                    image={item}
                    key={item.id}
                    onRemove={() => removeItem(item.id)}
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
            <section className="mx-auto flex w-full max-w-5xl items-center justify-between border-t border-[#e4e7ec] px-1 pt-6 text-xs text-[#98a2b3]">
              <span>JPG · PNG · WebP</span>
              <span>Up to 100 images per session</span>
            </section>
          )}

          <section className="mx-auto mt-12 grid w-full max-w-5xl gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
            <SettingsPanel onChange={setSettings} settings={settings} />
            <div className="flex items-start gap-3 rounded-lg border border-[#dbeafe] bg-[#f4f9ff] p-4 text-xs leading-5 text-[#667085]">
              <ShieldCheck
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-[#12b76a]"
              />
              <span>
                Compression begins automatically and updates whenever a setting
                changes.
              </span>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
