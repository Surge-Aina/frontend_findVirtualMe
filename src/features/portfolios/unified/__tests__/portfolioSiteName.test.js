import { resolvePublicSiteName } from "../portfolioSiteName";

describe("resolvePublicSiteName", () => {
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