import { describe, expect, it } from "vitest";
import { getConstrainedDimensions } from "./compress-image";

describe("image compression dimensions", () => {
  it("keeps smaller images at their original dimensions", () => {
    expect(getConstrainedDimensions(800, 600, 1920, 1080)).toEqual({
      height: 600,
      width: 800,
    });
  });

  it("scales landscape images down within both maximum dimensions", () => {
    expect(getConstrainedDimensions(4000, 3000, 1920, 1080)).toEqual({
      height: 1080,
      width: 1440,
    });
  });

  it("scales portrait images down within both maximum dimensions", () => {
    expect(getConstrainedDimensions(3000, 4000, 1080, 1080)).toEqual({
      height: 1080,
      width: 810,
    });
  });
});
