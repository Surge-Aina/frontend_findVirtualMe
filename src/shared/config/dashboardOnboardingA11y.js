/** When FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED is exactly "true", dashboard portfolio cards get a11y and first-run guidance. */
export function isDashboardOnboardingA11yEnabled(env = import.meta.env) {
  return String(env?.FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED || "") === "true";
}