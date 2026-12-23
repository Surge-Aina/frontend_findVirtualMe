import { isComponentLanguagesEnabled } from "../componentLanguagesFlag";

describe("componentLanguagesFlag", () => {
  it("is off unless VITE_COMPONENT_LANGUAGES_ENABLED is exactly true", () => {
    for (const value of [undefined, "", "false", "TRUE", "1", "yes"]) {
      const env = value === undefined ? {} : { VITE_COMPONENT_LANGUAGES_ENABLED: value };
      expect(isComponentLanguagesEnabled(env)).toBe(false);
    }
    expect(isComponentLanguagesEnabled({ VITE_COMPONENT_LANGUAGES_ENABLED: "true" })).toBe(true);
  });
});