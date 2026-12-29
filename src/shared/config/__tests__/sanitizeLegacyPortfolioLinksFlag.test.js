import { isSanitizeLegacyPortfolioLinksEnabled } from "../sanitizeLegacyPortfolioLinks";

describe("sanitizeLegacyPortfolioLinks flag", () => {
  it("is enabled only for the exact string true", () => {
    expect(isSanitizeLegacyPortfolioLinksEnabled({})).toBe(false);
    expect(
      isSanitizeLegacyPortfolioLinksEnabled({
        VITE_SANITIZE_LEGACY_PORTFOLIO_LINKS_ENABLED: "TRUE",
      })
    ).toBe(false);
    expect(
      isSanitizeLegacyPortfolioLinksEnabled({
        VITE_SANITIZE_LEGACY_PORTFOLIO_LINKS_ENABLED: "true",
      })
    ).toBe(true);
  });
});