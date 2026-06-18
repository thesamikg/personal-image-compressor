import { describe, expect, it } from "vitest";
import { MAX_FILE_SIZE_BYTES, MAX_IMAGE_COUNT } from "./file-utils";
import { validateFiles } from "./upload-validation";

const pngSignature = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

describe("upload validation", () => {
  it("accepts supported images with matching signatures", async () => {
    const image = new File([pngSignature], "valid.png", { type: "image/png" });

    const result = await validateFiles([image], {
      currentBytes: 0,
      currentCount: 0,
    });

    expect(result.accepted).toEqual([image]);
    expect(result.rejectedCount).toBe(0);
  });

  it("rejects MIME spoofing, empty files, and unsupported types", async () => {
    const result = await validateFiles(
      [
        new File(["fake"], "fake.png", { type: "image/png" }),
        new File([], "empty.jpg", { type: "image/jpeg" }),
        new File(["text"], "notes.txt", { type: "text/plain" }),
      ],
      { currentBytes: 0, currentCount: 0 },
    );

    expect(result.accepted).toHaveLength(0);
    expect(result.rejectedCount).toBe(3);
    expect(result.errors).toHaveLength(3);
  });

  it("rejects oversized images before reading their contents", async () => {
    const oversized = new File([pngSignature], "large.png", {
      type: "image/png",
    });
    Object.defineProperty(oversized, "size", {
      value: MAX_FILE_SIZE_BYTES + 1,
    });

    const result = await validateFiles([oversized], {
      currentBytes: 0,
      currentCount: 0,
    });

    expect(result.accepted).toHaveLength(0);
    expect(result.errors[0]).toContain("per-file limit");
  });

  it("enforces the image-count limit", async () => {
    const image = new File([pngSignature], "valid.png", { type: "image/png" });

    const result = await validateFiles([image], {
      currentBytes: 0,
      currentCount: MAX_IMAGE_COUNT,
    });

    expect(result.accepted).toHaveLength(0);
    expect(result.errors[0]).toContain(`${MAX_IMAGE_COUNT}`);
  });
});
