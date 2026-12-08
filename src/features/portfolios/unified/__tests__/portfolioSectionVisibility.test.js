import {
  filterSectionsForPublicNav,
  sectionHasRenderableContent,
} from "../portfolioSectionVisibility";

describe("portfolioSectionVisibility", () => {
  it("hides services nav when items would not render", () => {
    expect(sectionHasRenderableContent("services", "agent", { items: [] })).toBe(false);
    expect(
      sectionHasRenderableContent("services", "agent", {
        items: [{ title: "Catering", description: "Events" }],
      })
    ).toBe(true);
  });

  it("filters empty services from nav links", () => {
    const sections = [
      { type: "hero", order: 0, data: { title: "Biz" } },
      { type: "services", order: 1, data: { items: [{ title: "Core services", description: "x" }] } },
      { type: "contact", order: 2, data: {} },
    ];
    const emptyServices = [
      ...sections.slice(0, 1),
      { type: "services", order: 1, data: { items: [] } },
      sections[2],
    ];
    expect(filterSectionsForPublicNav(sections, "agent").map((s) => s.type)).toEqual([
      "hero",
      "services",
      "contact",
    ]);
    expect(filterSectionsForPublicNav(emptyServices, "agent").map((s) => s.type)).toEqual([
      "hero",
      "contact",
    ]);
  });
});