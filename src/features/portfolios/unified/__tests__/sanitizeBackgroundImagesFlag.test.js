import { isSanitizeBackgroundImagesEnabled } from "../sanitizeBackgroundImagesFlag";

describe("sanitizeBackgroundImagesFlag", () => {
  it("is false unless VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED is exactly true", () => {
    expect(isSanitizeBackgroundImagesEnabled({ VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED: "" })).toBe(
      false
    );
    expect(isSanitizeBackgroundImagesEnabled({})).toBe(false);
    expect(
      isSanitizeBackgroundImagesEnabled({ VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED: "TRUE" })
    ).toBe(false);
    expect(
      isSanitizeBackgroundImagesEnabled({ VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED: "true" })
    ).toBe(true);
  });
});