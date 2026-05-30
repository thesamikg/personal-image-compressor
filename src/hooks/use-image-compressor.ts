"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { compressImage } from "@/lib/compress-image";
import { isSupportedImage } from "@/lib/file-utils";
import type { CompressionSettings, ImageItem } from "@/types/image-compressor";

const MAX_PARALLEL_COMPRESSIONS = 4;

const DEFAULT_SETTINGS: CompressionSettings = {
  quality: 0.75,
  maxWidth: 1920,
  maxHeight: 1080,
  outputFormat: "original",
};

function revokeCompressedUrl(item: ImageItem) {
  if (item.compressedUrl) {
    URL.revokeObjectURL(item.compressedUrl);
  }
}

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
  const itemSignature = useMemo(
    () => items.map((item) => item.id).join("|"),
    [items],
  );

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const addFiles = useCallback((fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    const supported = files.filter(isSupportedImage);
    const rejectedCount = files.length - supported.length;

    if (supported.length > 0) {
      setItems((current) => [...current, ...supported.map(createImageItem)]);
    }

    return {
      addedCount: supported.length,
      rejectedCount,
    };
  }, []);

  const removeAll = useCallback(() => {
    generationRef.current += 1;
    setItems((current) => {
      current.forEach((item) => {
        URL.revokeObjectURL(item.originalUrl);
        revokeCompressedUrl(item);
      });

      return [];
    });
  }, []);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        URL.revokeObjectURL(item.originalUrl);
        revokeCompressedUrl(item);
      });
    };
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      setIsCompressing(false);
      return;
    }

    const generation = generationRef.current + 1;
    generationRef.current = generation;
    const timeout = window.setTimeout(() => {
      setIsCompressing(true);
      setItems((current) =>
        current.map((item) => {
          revokeCompressedUrl(item);
          return {
            ...item,
            compressedBlob: undefined,
            compressedName: undefined,
            compressedUrl: undefined,
            error: undefined,
            reduction: undefined,
            status: "queued",
          };
        }),
      );

      const sourceItems = itemsRef.current;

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
            const result = await compressImage(item.file, settings);

            if (generationRef.current !== generation) {
              return;
            }

            const compressedUrl = URL.createObjectURL(result.blob);
            const reduction = Math.round(
              (1 - result.blob.size / item.file.size) * 100,
            );

            setItems((current) =>
              current.map((currentItem) => {
                if (currentItem.id !== item.id) {
                  return currentItem;
                }

                revokeCompressedUrl(currentItem);

                return {
                  ...currentItem,
                  compressedBlob: result.blob,
                  compressedName: result.name,
                  compressedUrl,
                  reduction,
                  status: "done",
                };
              }),
            );
          } catch (error) {
            if (generationRef.current !== generation) {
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
    };
  }, [itemSignature, items.length, settings]);

  return {
    addFiles,
    isCompressing,
    items,
    removeAll,
    settings,
    setSettings,
  };
}
