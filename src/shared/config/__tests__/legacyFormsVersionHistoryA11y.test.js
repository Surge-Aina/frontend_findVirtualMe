import { isLegacyFormsVersionHistoryA11yEnabled } from "../legacyFormsVersionHistoryA11y";

describe("legacyFormsVersionHistoryA11y config", () => {
  it("is false unless VITE_LEGACY_FORMS_VERSION_HISTORY_A11Y_ENABLED is exactly true", () => {
    expect(isLegacyFormsVersionHistoryA11yEnabled({})).toBe(false);
    expect(isLegacyFormsVersionHistoryA11yEnabled({ VITE_LEGACY_FORMS_VERSION_HISTORY_A11Y_ENABLED: "true" })).toBe(true);
  });
});