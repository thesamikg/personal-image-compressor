import { describe, expect, it } from "vitest";
import { getUniqueZipName } from "./zip-utils";

describe("ZIP file naming", () => {
  it("preserves the first name and suffixes collisions", () => {
    const names = new Set<string>();

    expect(getUniqueZipName("photo-compressed.jpg", names)).toBe(
      "photo-compressed.jpg",
    );
    expect(getUniqueZipName("photo-compressed.jpg", names)).toBe(
      "photo-compressed-2.jpg",
    );
    expect(getUniqueZipName("photo-compressed.jpg", names)).toBe(
      "photo-compressed-3.jpg",
    );
  });

  it("handles extensionless names", () => {
    const names = new Set<string>();

    expect(getUniqueZipName("photo", names)).toBe("photo");
    expect(getUniqueZipName("photo", names)).toBe("photo-2");
  });
});
