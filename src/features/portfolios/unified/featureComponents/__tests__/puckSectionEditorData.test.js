import {
  buildPuckSectionEditorData,
  puckSectionEditorSignature,
  shouldSyncPuckSectionEditorData,
} from "../puckSectionEditorData";

describe("puckSectionEditorData", () => {
  const section = {
    _id: "sec-services-1",
    type: "services",
    data: {
      sectionTitle: "Our services",
      items: [
        { title: "Consulting", description: "Strategy" },
        { title: "Design", description: "UX" },
      ],
    },
  };

  it("builds puck data with service items in order", () => {
    const data = buildPuckSectionEditorData(section, "Services", "agent");
    const items = data.content[0].props.items;
    expect(items.map((item) => item.title)).toEqual(["Consulting", "Design"]);
  });

  it("applies a later parent update when section data changes externally", () => {
    const local = puckSectionEditorSignature(section, "Services", "agent");
    const updated = {
      ...section,
      data: {
        ...section.data,
        sectionTitle: "Updated services",
      },
    };
    const parentSignature = puckSectionEditorSignature(updated, "Services", "agent");
    expect(shouldSyncPuckSectionEditorData(parentSignature, local)).toBe(false);
    expect(shouldSyncPuckSectionEditorData(parentSignature, parentSignature)).toBe(true);
  });

  it("does not reset editor state while parent is stale after a local reorder", () => {
    const parentSignature = puckSectionEditorSignature(section, "Services", "agent");
    const reordered = {
      ...section,
      data: {
        ...section.data,
        items: [
          { title: "Design", description: "UX" },
          { title: "Consulting", description: "Strategy" },
        ],
      },
    };
    const emittedSignature = puckSectionEditorSignature(reordered, "Services", "agent");
    expect(shouldSyncPuckSectionEditorData(parentSignature, emittedSignature)).toBe(false);
    expect(shouldSyncPuckSectionEditorData(emittedSignature, emittedSignature)).toBe(true);
  });
});