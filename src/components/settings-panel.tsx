"use client";

import type { ChangeEvent } from "react";
import { ChevronDown, Maximize2, SlidersHorizontal, Sparkles } from "lucide-react";
import { MAX_IMAGE_DIMENSION, sanitizeDimension } from "@/lib/file-utils";
import type {
  CompressionSettings,
  OutputFormat,
} from "@/types/image-compressor";

interface SettingsPanelProps {
  settings: CompressionSettings;
  onChange: (settings: CompressionSettings) => void;
}

const outputFormats: { value: OutputFormat; label: string }[] = [
  { value: "original", label: "Original" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
  { value: "image/webp", label: "WebP" },
];

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  const updateSetting = <K extends keyof CompressionSettings>(
    key: K,
    value: CompressionSettings[K],
  ) => {
    onChange({ ...settings, [key]: value });
  };

  const handleNumberChange =
    (key: "maxWidth" | "maxHeight") =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = Number(event.target.value);
      updateSetting(key, sanitizeDimension(value));
    };

  return (
    <section className="rounded-lg border border-[#e4e7ec] bg-white p-5 shadow-[0_14px_40px_rgba(16,24,40,0.06)] sm:p-6">
      <div className="mb-7 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-[#eaf4ff] text-[#2f80ed]">
            <SlidersHorizontal aria-hidden className="size-[18px]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#101828]">
              Compression options
            </h2>
            <p className="mt-0.5 text-xs text-[#98a2b3]">Updates automatically</p>
          </div>
        </div>
        <Sparkles aria-hidden className="size-4 text-[#f79009]" />
      </div>

      <div className="space-y-6">
        <label className="block">
          <span className="flex items-end justify-between text-sm font-medium text-[#344054]">
            Quality
            <span className="font-mono text-2xl font-medium text-[#101828]">
              {Math.round(settings.quality * 100)}%
            </span>
          </span>
          <input
            className="mt-5 h-1.5 w-full cursor-pointer accent-[#2f80ed]"
            max={100}
            min={10}
            onChange={(event) =>
              updateSetting("quality", Number(event.target.value) / 100)
            }
            type="range"
            value={Math.round(settings.quality * 100)}
          />
        </label>

        <div>
          <span className="mb-3 flex items-center gap-2 text-sm font-medium text-[#344054]">
            <Maximize2 aria-hidden className="size-4 text-[#98a2b3]" />
            Maximum dimensions
          </span>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <label>
              <span className="sr-only">Max width</span>
              <input
                className="h-12 w-full rounded-lg border border-[#d0d5dd] bg-[#fcfcfd] px-3 text-center font-mono text-sm text-[#101828] outline-none transition focus:border-[#2f80ed] focus:ring-4 focus:ring-[#eaf4ff]"
                min={1}
                max={MAX_IMAGE_DIMENSION}
                onChange={handleNumberChange("maxWidth")}
                type="number"
                value={settings.maxWidth}
              />
            </label>
            <span className="text-sm text-[#98a2b3]">×</span>
            <label>
              <span className="sr-only">Max height</span>
              <input
                className="h-12 w-full rounded-lg border border-[#d0d5dd] bg-[#fcfcfd] px-3 text-center font-mono text-sm text-[#101828] outline-none transition focus:border-[#2f80ed] focus:ring-4 focus:ring-[#eaf4ff]"
                min={1}
                max={MAX_IMAGE_DIMENSION}
                onChange={handleNumberChange("maxHeight")}
                type="number"
                value={settings.maxHeight}
              />
            </label>
          </div>
          <div className="mt-2 flex justify-between px-1 text-[11px] text-[#98a2b3]">
            <span>Width</span>
            <span>Height</span>
          </div>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-[#344054]">
            Output format
          </span>
          <div className="relative mt-2">
            <select
              className="h-12 w-full appearance-none rounded-lg border border-[#d0d5dd] bg-[#fcfcfd] px-4 pr-10 text-sm font-medium text-[#101828] outline-none transition focus:border-[#2f80ed] focus:ring-4 focus:ring-[#eaf4ff]"
              onChange={(event) =>
                updateSetting("outputFormat", event.target.value as OutputFormat)
              }
              value={settings.outputFormat}
            >
              {outputFormats.map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#98a2b3]"
            />
          </div>
          {settings.outputFormat === "image/png" ? (
            <p className="mt-2 text-xs leading-5 text-[#667085]">
              PNG is lossless, so the quality setting has limited effect.
            </p>
          ) : null}
        </label>
      </div>
    </section>
  );
}
