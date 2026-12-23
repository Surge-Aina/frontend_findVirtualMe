import { isSanitizeSummaryLinksEnabled } from "../sanitizeSummaryLinksFlag";

describe("isSanitizeSummaryLinksEnabled", () => {
  it("is false unless VITE_SANITIZE_SUMMARY_LINKS_ENABLED is exactly true", () => {
    expect(isSanitizeSummaryLinksEnabled({})).toBe(false);
    expect(isSanitizeSummaryLinksEnabled({ VITE_SANITIZE_SUMMARY_LINKS_ENABLED: "" })).toBe(false);
    expect(isSanitizeSummaryLinksEnabled({ VITE_SANITIZE_SUMMARY_LINKS_ENABLED: "false" })).toBe(
      false
    );
    expect(isSanitizeSummaryLinksEnabled({ VITE_SANITIZE_SUMMARY_LINKS_ENABLED: "TRUE" })).toBe(
      false
    );
    expect(isSanitizeSummaryLinksEnabled({ VITE_SANITIZE_SUMMARY_LINKS_ENABLED: "1" })).toBe(false);
    expect(isSanitizeSummaryLinksEnabled({ VITE_SANITIZE_SUMMARY_LINKS_ENABLED: "yes" })).toBe(
      false
    );
    expect(isSanitizeSummaryLinksEnabled({ VITE_SANITIZE_SUMMARY_LINKS_ENABLED: "true" })).toBe(
      true
    );
  });
});