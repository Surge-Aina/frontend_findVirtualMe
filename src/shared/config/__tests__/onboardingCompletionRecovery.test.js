import { isOnboardingCompletionRecoveryEnabled } from "../onboardingCompletionRecovery";

describe("onboardingCompletionRecovery config", () => {
  const key = "FEATURE_ONBOARDING_COMPLETION_RECOVERY_ENABLED";

  it("is true only when the env value is exactly true", () => {
    expect(isOnboardingCompletionRecoveryEnabled({ [key]: undefined })).toBe(false);
    expect(isOnboardingCompletionRecoveryEnabled({ [key]: "false" })).toBe(false);
    expect(isOnboardingCompletionRecoveryEnabled({ [key]: "TRUE" })).toBe(false);
    expect(isOnboardingCompletionRecoveryEnabled({ [key]: "true" })).toBe(true);
  });
});
