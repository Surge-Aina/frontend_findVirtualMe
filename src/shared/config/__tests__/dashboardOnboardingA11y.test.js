import { isDashboardOnboardingA11yEnabled } from "../dashboardOnboardingA11y";

describe("dashboardOnboardingA11y config", () => {
  it("is false unless FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED is exactly true", () => {
    expect(isDashboardOnboardingA11yEnabled({})).toBe(false);
    expect(isDashboardOnboardingA11yEnabled({ FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED: "" })).toBe(false);
    expect(isDashboardOnboardingA11yEnabled({ FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED: "false" })).toBe(
      false
    );
    expect(isDashboardOnboardingA11yEnabled({ FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED: "TRUE" })).toBe(
      false
    );
    expect(isDashboardOnboardingA11yEnabled({ FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED: "true" })).toBe(
      true
    );
  });
});