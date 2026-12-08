import { resolvePublicSiteName } from "../portfolioSiteName";

describe("resolvePublicSiteName", () => {
  it("prefers portfolio businessName over owner personal names", () => {
    const portfolio = {
      businessName: "Demo Crumb Bakery 3",
      title: "Demo Baker (test)",
      sections: [
        { type: "summary", data: { name: "Demo Baker (test)" } },
        { type: "hero", data: { title: "Demo Baker (test)" } },
      ],
    };
    expect(resolvePublicSiteName(portfolio)).toBe("Demo Crumb Bakery 3");
  });

  it("prefers summary name over portfolio title", () => {
    const portfolio = {
      title: "Demo Crumb Bakery 2",
      sections: [
        { type: "summary", data: { name: "Demo Crumb Bakery" } },
        { type: "hero", data: { title: "Other Title" } },
      ],
    };
    expect(resolvePublicSiteName(portfolio)).toBe("Demo Crumb Bakery");
  });
});