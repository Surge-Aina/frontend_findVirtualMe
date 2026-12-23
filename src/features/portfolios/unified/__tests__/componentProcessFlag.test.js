import { isComponentProcessEnabled } from "../componentProcessFlag";

describe("componentProcessFlag", () => {
  it("is off unless VITE_COMPONENT_PROCESS_ENABLED is exactly true", () => {
    for (const value of [undefined, "", "false", "TRUE", "1", "yes"]) {
      const env = value === undefined ? {} : { VITE_COMPONENT_PROCESS_ENABLED: value };
      expect(isComponentProcessEnabled(env)).toBe(false);
    }
    expect(isComponentProcessEnabled({ VITE_COMPONENT_PROCESS_ENABLED: "true" })).toBe(true);
  });
});