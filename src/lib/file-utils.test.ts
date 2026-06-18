import { describe, expect, it, vi } from "vitest";
import {
  MAX_IMAGE_DIMENSION,
  downloadBlob,
  formatBytes,
  getCompressedFileName,
  hasValidImageSignature,
  sanitizeDimension,
} from "./file-utils";

describe("file utilities", () => {
  it("formats byte values consistently", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(Number.NaN)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(10 * 1024)).toBe("10 KB");
  });

  it("clamps canvas dimensions to a browser-safe range", () => {
    expect(sanitizeDimension(Number.NaN)).toBe(1);
    expect(sanitizeDimension(0)).toBe(1);
    expect(sanitizeDimension(1920.4)).toBe(1920);
    expect(sanitizeDimension(MAX_IMAGE_DIMENSION + 1)).toBe(
      MAX_IMAGE_DIMENSION,
    );
  });

  it("generates output names for converted files", () => {
    const file = new File(["image"], "holiday.photo.png", { type: "image/png" });

    expect(getCompressedFileName(file, "image/jpeg")).toBe(
      "holiday.photo-compressed.jpg",
    );
    expect(getCompressedFileName(file, "image/webp")).toBe(
      "holiday.photo-compressed.webp",
    );
  });

  it("checks image signatures instead of trusting MIME type alone", async () => {
    const validPng = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
      "valid.png",
      { type: "image/png" },
    );
    const fakePng = new File(["not an image"], "fake.png", {
      type: "image/png",
    });

    await expect(hasValidImageSignature(validPng)).resolves.toBe(true);
    await expect(hasValidImageSignature(fakePng)).resolves.toBe(false);
  });

  it("delays URL revocation until after the browser download starts", () => {
    vi.useFakeTimers();
    const click = vi.fn();
    const remove = vi.fn();
    const anchor = { click, download: "", href: "", remove };
    const createObjectURL = vi.fn(() => "blob:download");
    const revokeObjectURL = vi.fn();

    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    vi.stubGlobal("document", {
      body: { appendChild: vi.fn() },
      createElement: vi.fn(() => anchor),
    });
    vi.stubGlobal("window", { setTimeout });

    downloadBlob(new Blob(["image"]), "photo.jpg");

    expect(click).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(revokeObjectURL).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:download");

    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
});
