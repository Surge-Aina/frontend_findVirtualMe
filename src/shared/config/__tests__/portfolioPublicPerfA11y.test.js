import {
  applyPortfolioSeoMetadata,
  isPortfolioPublicPerfA11yEnabled,
  portfolioPublicSectionDomId,
  publicLazyImageAttrs,
} from "../portfolioPublicPerfA11y";

describe("portfolioPublicPerfA11y config", () => {
  it("is false unless VITE_PORTFOLIO_PUBLIC_PERF_A11Y_ENABLED is exactly true", () => {
    expect(isPortfolioPublicPerfA11yEnabled({})).toBe(false);
    expect(isPortfolioPublicPerfA11yEnabled({ VITE_PORTFOLIO_PUBLIC_PERF_A11Y_ENABLED: "TRUE" })).toBe(
      false
    );
    expect(isPortfolioPublicPerfA11yEnabled({ VITE_PORTFOLIO_PUBLIC_PERF_A11Y_ENABLED: "true" })).toBe(
      true
    );
  });

  it("portfolioPublicSectionDomId dedupes repeated section types when flag on", () => {
    const seen = new Set();
    const a = { type: "faq", _id: "a1", order: 1 };
    const b = { type: "faq", _id: "b2", order: 2 };
    expect(portfolioPublicSectionDomId(a, seen, true)).toBe("faq");
    expect(portfolioPublicSectionDomId(b, seen, true)).toBe("section-b2");
  });

  it("publicLazyImageAttrs is empty when flag is off", () => {
    expect(publicLazyImageAttrs({})).toEqual({});
  });

  it("applyPortfolioSeoMetadata restores title and removes meta tags it created", () => {
    document.title = "Previous title";
    const restore = applyPortfolioSeoMetadata(
      { siteTitle: "Live title", metaDescription: "Summary", keywords: "one,two" },
      { fallbackTitle: "Fallback title" }
    );
    expect(document.title).toBe("Live title");
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "Summary"
    );
    restore();
    expect(document.title).toBe("Previous title");
    expect(document.querySelector('meta[name="description"]')).toBeNull();
    expect(document.querySelector('meta[name="keywords"]')).toBeNull();
  });
});