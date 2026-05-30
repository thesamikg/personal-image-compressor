"use client";

import type { ChangeEvent } from "react";
import { SlidersHorizontal } from "lucide-react";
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
      updateSetting(key, Number.isFinite(value) ? Math.max(1, value) : 1);
    };

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <SlidersHorizontal aria-hidden className="size-5 text-teal-700" />
        <h2 className="text-base font-semibold text-zinc-950">
          Compression settings
        </h2>
      </div>

      <div className="grid gap-5 lg:grid-cols-4">
        <label className="lg:col-span-2">
          <span className="flex items-center justify-between text-sm font-medium text-zinc-800">
            Quality
            <span className="font-mono text-xs text-zinc-500">
              {Math.round(settings.quality * 100)}%
            </span>
          </span>
          <input
            className="mt-3 h-2 w-full cursor-pointer accent-teal-600"
            max={100}
            min={10}
            onChange={(event) =>
              updateSetting("quality", Number(event.target.value) / 100)
            }
            type="range"
            value={Math.round(settings.quality * 100)}
          />
        </label>

        <label>
          <span className="text-sm font-medium text-zinc-800">Max width</span>
          <input
            className="mt-2 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm text-zinc-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            min={1}
            onChange={handleNumberChange("maxWidth")}
            type="number"
            value={settings.maxWidth}
          />
        </label>

        <label>
          <span className="text-sm font-medium text-zinc-800">Max height</span>
          <input
            className="mt-2 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm text-zinc-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            min={1}
            onChange={handleNumberChange("maxHeight")}
            type="number"
            value={settings.maxHeight}
          />
        </label>

        <label className="lg:col-span-2">
          <span className="text-sm font-medium text-zinc-800">
            Output format
          </span>
          <select
            className="mt-2 h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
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
        </label>
      </div>
    </section>
  );
}
