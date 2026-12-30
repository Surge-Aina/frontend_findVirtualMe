/** When FEATURE_ONBOARDING_COMPLETION_RECOVERY_ENABLED is exactly "true", onboarding persists progress and recovers after failed signup. */
export function isOnboardingCompletionRecoveryEnabled(env = import.meta.env) {
  return String(env?.FEATURE_ONBOARDING_COMPLETION_RECOVERY_ENABLED || "") === "true";
}
