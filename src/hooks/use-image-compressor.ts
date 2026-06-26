"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { compressImage } from "@/lib/compress-image";
import { validateFiles } from "@/lib/upload-validation";
import type {
  AddFilesResult,
  CompressionSettings,
  ImageItem,
} from "@/types/image-compressor";

const MAX_PARALLEL_COMPRESSIONS = 4;

const DEFAULT_SETTINGS: CompressionSettings = {
  quality: 0.75,
  maxWidth: 1920,
  maxHeight: 1080,
  outputFormat: "original",
};

function createImageItem(file: File): ImageItem {
  return {
    id: crypto.randomUUID(),
    file,
    originalUrl: URL.createObjectURL(file),
    status: "queued",
  };
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<void>,
) {
  let index = 0;
  const runners = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (index < items.length) {
        const currentIndex = index;
        index += 1;
        await worker(items[currentIndex], currentIndex);
        await new Promise((resolve) => window.setTimeout(resolve, 0));
      }
    },
  );

  await Promise.all(runners);
}

export function useImageCompressor() {
  const [settings, setSettings] =
    useState<CompressionSettings>(DEFAULT_SETTINGS);
  const [items, setItems] = useState<ImageItem[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const generationRef = useRef(0);
  const itemsRef = useRef<ImageItem[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const settingsSignatureRef = useRef("");
  const itemSignature = useMemo(
    () => items.map((item) => item.id).join("|"),
    [items],
  );

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const addFiles = useCallback(
    async (fileList: FileList | File[]): Promise<AddFilesResult> => {
      const currentItems = itemsRef.current;
      const { accepted, errors, rejectedCount } = await validateFiles(fileList, {
        currentBytes: currentItems.reduce((total, item) => total + item.file.size, 0),
        currentCount: currentItems.length,
      });

      if (accepted.length > 0) {
        setItems((current) => [...current, ...accepted.map(createImageItem)]);
      }

      return {
        addedCount: accepted.length,
        errors,
        rejectedCount,
      };
    },
    [],
  );

  const removeAll = useCallback(() => {
    generationRef.current += 1;
    abortControllerRef.current?.abort();
    setItems((current) => {
      current.forEach((item) => {
        URL.revokeObjectURL(item.originalUrl);
      });

      return [];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) =>
      current.filter((item) => {
        if (item.id === id) {
          URL.revokeObjectURL(item.originalUrl);
          return false;
        }

        return true;
      }),
    );
  }, []);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        URL.revokeObjectURL(item.originalUrl);
      });
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      setIsCompressing(false);
      return;
    }

    const generation = generationRef.current + 1;
    generationRef.current = generation;
    abortControllerRef.current?.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    const settingsSignature = JSON.stringify(settings);
    const settingsChanged = settingsSignatureRef.current !== settingsSignature;
    settingsSignatureRef.current = settingsSignature;
    const timeout = window.setTimeout(() => {
      setIsCompressing(true);
      const sourceItems = settingsChanged
        ? itemsRef.current
        : itemsRef.current.filter((item) => item.status !== "done");
      const sourceIds = new Set(sourceItems.map((item) => item.id));

      setItems((current) =>
        current.map((item) => {
          if (!sourceIds.has(item.id)) {
            return item;
          }

          return {
            ...item,
            compressedBlob: undefined,
            compressedHeight: undefined,
            compressedName: undefined,
            compressedWidth: undefined,
            error: undefined,
            reduction: undefined,
            status: "queued",
          };
        }),
      );

      void runWithConcurrency(
        sourceItems,
        MAX_PARALLEL_COMPRESSIONS,
        async (item) => {
          if (generationRef.current !== generation) {
            return;
          }

          setItems((current) =>
            current.map((currentItem) =>
              currentItem.id === item.id
                ? { ...currentItem, status: "compressing" }
                : currentItem,
            ),
          );

          try {
            const result = await compressImage(
              item.file,
              settings,
              abortController.signal,
            );

            if (generationRef.current !== generation) {
              return;
            }

            const reduction = Math.round(
              (1 - result.blob.size / item.file.size) * 100,
            );

            setItems((current) =>
              current.map((currentItem) => {
                if (currentItem.id !== item.id) {
                  return currentItem;
                }

                return {
                  ...currentItem,
                  compressedBlob: result.blob,
                  compressedHeight: result.height,
                  compressedName: result.name,
                  compressedWidth: result.width,
                  reduction,
                  status: "done",
                };
              }),
            );
          } catch (error) {
            if (generationRef.current !== generation) {
              return;
            }

            if (error instanceof DOMException && error.name === "AbortError") {
              return;
            }

            setItems((current) =>
              current.map((currentItem) =>
                currentItem.id === item.id
                  ? {
                      ...currentItem,
                      error:
                        error instanceof Error
                          ? error.message
                          : "Compression failed.",
                      status: "error",
                    }
                  : currentItem,
              ),
            );
          }
        },
      ).finally(() => {
        if (generationRef.current === generation) {
          setIsCompressing(false);
        }
      });
    }, 350);

    return () => {
      window.clearTimeout(timeout);
      abortController.abort();
    };
  }, [itemSignature, items.length, settings]);

  return {
    addFiles,
    isCompressing,
    items,
    removeAll,
    removeItem,
    settings,
    setSettings,
  };
}
