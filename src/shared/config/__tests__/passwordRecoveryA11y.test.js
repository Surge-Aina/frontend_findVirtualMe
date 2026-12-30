import { isPasswordRecoveryA11yEnabled } from "../passwordRecoveryA11y";

describe("passwordRecoveryA11y config", () => {
  it("is false unless FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED is exactly true", () => {
    expect(isPasswordRecoveryA11yEnabled({})).toBe(false);
    expect(isPasswordRecoveryA11yEnabled({ FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED: "" })).toBe(false);
    expect(isPasswordRecoveryA11yEnabled({ FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED: "false" })).toBe(false);
    expect(isPasswordRecoveryA11yEnabled({ FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED: "TRUE" })).toBe(false);
    expect(isPasswordRecoveryA11yEnabled({ FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED: "true" })).toBe(true);
  });
});
