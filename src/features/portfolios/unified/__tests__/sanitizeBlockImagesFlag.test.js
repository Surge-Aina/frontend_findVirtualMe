import { isSanitizeBlockImagesEnabled } from "../sanitizeBlockImagesFlag";

describe("sanitizeBlockImagesFlag", () => {
  it("is false unless VITE_SANITIZE_BLOCK_IMAGES_ENABLED is exactly true", () => {
    expect(isSanitizeBlockImagesEnabled({ VITE_SANITIZE_BLOCK_IMAGES_ENABLED: "" })).toBe(false);
    expect(isSanitizeBlockImagesEnabled({})).toBe(false);
    expect(isSanitizeBlockImagesEnabled({ VITE_SANITIZE_BLOCK_IMAGES_ENABLED: "TRUE" })).toBe(false);
    expect(isSanitizeBlockImagesEnabled({ VITE_SANITIZE_BLOCK_IMAGES_ENABLED: "true" })).toBe(true);
  });
});