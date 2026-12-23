import { isSanitizeLegacyHtmlEnabled } from "../sanitizeLegacyHtmlFlag";

describe("sanitizeLegacyHtmlFlag", () => {
  it("is false unless VITE_SANITIZE_LEGACY_HTML_ENABLED is exactly true", () => {
    expect(isSanitizeLegacyHtmlEnabled({ VITE_SANITIZE_LEGACY_HTML_ENABLED: "" })).toBe(false);
    expect(isSanitizeLegacyHtmlEnabled({})).toBe(false);
    expect(isSanitizeLegacyHtmlEnabled({ VITE_SANITIZE_LEGACY_HTML_ENABLED: "false" })).toBe(false);
    expect(isSanitizeLegacyHtmlEnabled({ VITE_SANITIZE_LEGACY_HTML_ENABLED: "TRUE" })).toBe(false);
    expect(isSanitizeLegacyHtmlEnabled({ VITE_SANITIZE_LEGACY_HTML_ENABLED: "true" })).toBe(true);
  });
});