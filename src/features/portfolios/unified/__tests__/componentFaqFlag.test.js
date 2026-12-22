import { isComponentFaqEnabled } from "../componentFaqFlag";

describe("componentFaqFlag", () => {
  it("is off when unset", () => {
    expect(isComponentFaqEnabled({ VITE_COMPONENT_FAQ_ENABLED: "" })).toBe(false);
  });

  it("is on only for true", () => {
    expect(isComponentFaqEnabled({ VITE_COMPONENT_FAQ_ENABLED: "true" })).toBe(true);
    expect(isComponentFaqEnabled({ VITE_COMPONENT_FAQ_ENABLED: "TRUE" })).toBe(true);
    expect(isComponentFaqEnabled({ VITE_COMPONENT_FAQ_ENABLED: "1" })).toBe(false);
  });
});