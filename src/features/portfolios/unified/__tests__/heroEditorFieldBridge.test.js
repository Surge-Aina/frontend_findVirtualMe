import {
  heroEditorApplyChange,
  heroEditorDisplayFields,
} from "../heroEditorFieldBridge";

describe("heroEditorFieldBridge", () => {
  it("hydrates agent hero name and bio from title/description and summary", () => {
    const display = heroEditorDisplayFields(
      { title: "Demo Bakery", description: "Fresh sourdough daily." },
      "agent",
      [{ type: "summary", data: { name: "Ignored when title set" } }]
    );
    expect(display.name).toBe("Demo Bakery");
    expect(display.bio).toBe("Fresh sourdough daily.");
  });

  it("falls back to summary when agent hero lacks title/description", () => {
    const display = heroEditorDisplayFields(
      {},
      "agent",
      [{ type: "summary", data: { name: "North Cafe", summary: "Neighborhood coffee and pastries." } }]
    );
    expect(display.name).toBe("North Cafe");
    expect(display.bio).toBe("Neighborhood coffee and pastries.");
  });

  it("persists agent bio edits to description when description was empty", () => {
    const next = heroEditorApplyChange({ title: "Biz" }, "bio", "Updated blurb.", "agent");
    expect(next.bio).toBe("Updated blurb.");
    expect(next.description).toBe("Updated blurb.");
  });

  it("mirrors hero title when name was unset and the user types a new name", () => {
    const next = heroEditorApplyChange(
      { title: "Demo Crumb Bakery" },
      "name",
      "Demo Crumb Bakery two",
      "agent"
    );
    expect(next.name).toBe("Demo Crumb Bakery two");
    expect(next.title).toBe("Demo Crumb Bakery two");
  });

  it("does not overwrite a distinct hero title when editing name", () => {
    const next = heroEditorApplyChange(
      { title: "Artisan cakes and pastries in Pune", name: "" },
      "name",
      "North Bakery",
      "agent"
    );
    expect(next.name).toBe("North Bakery");
    expect(next.title).toBe("Artisan cakes and pastries in Pune");
  });

  it("keeps interior and trailing spaces in agent hero display fields while typing", () => {
    const display = heroEditorDisplayFields(
      { title: "Demo Crumb Bakery", name: "Demo Crumb Bakery two", bio: "Fresh bread daily" },
      "agent",
      []
    );
    expect(display.name).toBe("Demo Crumb Bakery two");
    expect(display.bio).toBe("Fresh bread daily");

    const withEdgeSpace = heroEditorDisplayFields(
      { title: "Demo Crumb Bakery", name: "Demo Crumb Bakery two " },
      "agent",
      []
    );
    expect(withEdgeSpace.name).toBe("Demo Crumb Bakery two ");
  });

  it("preserves spaces in bio edits mirrored to description", () => {
    const next = heroEditorApplyChange(
      { title: "Biz" },
      "bio",
      "Line one and line two",
      "agent"
    );
    expect(next.bio).toBe("Line one and line two");
    expect(next.description).toBe("Line one and line two");
  });
});