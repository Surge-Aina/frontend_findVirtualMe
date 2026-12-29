import {
  mergeAttachPortfolioOptions,
  normalizeByodHostnameInput,
  validateByodHostname,
} from "../byodAttach";

describe("byodAttach hostname helpers", () => {
  it("normalizes common hostname input", () => {
    expect(normalizeByodHostnameInput("  Shop.Example.COM. ")).toBe("shop.example.com");
  });

  it("validates FQDN and rejects platform hosts", () => {
    expect(validateByodHostname("shop.brand.co.uk")).toEqual({
      ok: true,
      hostname: "shop.brand.co.uk",
    });
    expect(validateByodHostname("findvirtual.me").ok).toBe(false);
    expect(validateByodHostname("https://www.portfolio.example.com/path")).toEqual({
      ok: true,
      hostname: "www.portfolio.example.com",
    });
    expect(validateByodHostname("https://shop.example.test:443/").ok).toBe(false);
    expect(validateByodHostname("shop.example.test:443").ok).toBe(false);
  });
});

describe("mergeAttachPortfolioOptions", () => {
  it("merges legacy user portfolios with mine rows without duplicates", () => {
    const merged = mergeAttachPortfolioOptions(
      [{ portfolioId: "507f1f77bcf86cd799439099", portfolioType: "healthcare", _id: "a" }],
      [{ _id: "507f1f77bcf86cd799439099", template: "healthcare", title: "Clinic" }, { _id: "60c72b2f9b1d8b001f123456", template: "handyman" }]
    );

    expect(merged).toHaveLength(2);
    expect(merged.find((p) => p.portfolioId === "507f1f77bcf86cd799439099")?.title).toBe("Clinic");
    expect(merged.find((p) => p.portfolioId === "60c72b2f9b1d8b001f123456")?.portfolioType).toBe(
      "handyman"
    );
  });
});