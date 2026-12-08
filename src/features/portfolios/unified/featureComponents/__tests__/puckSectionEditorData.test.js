import {
  buildPuckSectionEditorData,
  puckSectionEditorUiState,
} from "../puckSectionEditorData";

describe("puckSectionEditorData", () => {
  it("builds single-item puck data for services section shape", () => {
    const section = {
      _id: "6b17d1060808480b2f1dca1f-services",
      type: "services",
      data: {
        sectionTitle: "Our bakery services",
        items: [
          {
            title: "Sourdough loaves",
            description: "Daily sourdough and seasonal bakes.",
            features: ["Pickup", "Pre-order"],
          },
          {
            title: "Custom birthday cakes",
            description: "Celebration cakes made to order.",
            bullets: ["Kids themes", "Dietary options"],
          },
        ],
      },
    };

    const data = buildPuckSectionEditorData(section, "Services", "agent");
    expect(data.content).toHaveLength(1);
    expect(data.content[0].type).toBe("Services");
    expect(data.content[0].props.id).toBe(section._id);
    expect(data.content[0].props.title).toBe("Our bakery services");
    expect(data.content[0].props.items[0].title).toBe("Sourdough loaves");
    expect(data.content[0].props.items[1].features).toEqual([
      { text: "Kids themes" },
      { text: "Dietary options" },
    ]);
  });

  it("selects the lone puck content item for Fields and Preview", () => {
    expect(puckSectionEditorUiState()).toEqual({ itemSelector: { index: 0 } });
  });
});