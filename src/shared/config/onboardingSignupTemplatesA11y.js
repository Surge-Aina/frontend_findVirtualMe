/** When VITE_ONBOARDING_SIGNUP_TEMPLATES_A11Y_ENABLED is exactly "true", signup and onboarding template pickers get accessibility enhancements. */
export function isOnboardingSignupTemplatesA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_ONBOARDING_SIGNUP_TEMPLATES_A11Y_ENABLED || "") === "true";
}