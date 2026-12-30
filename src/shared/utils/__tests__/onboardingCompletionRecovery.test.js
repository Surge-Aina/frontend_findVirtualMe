import {
  clearOnboardingCompletionRecovery,
  readOnboardingCompletionRecovery,
  sanitizeOnboardingDataForStorage,
  writeOnboardingCompletionRecovery,
} from "../onboardingCompletionRecovery";

describe("onboardingCompletionRecovery storage", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("strips passwords from persisted onboarding data", () => {
    const sanitized = sanitizeOnboardingDataForStorage({
      goal: "get-hired",
      account: { email: "a@b.co", password: "Secret1!" },
      userInfo: { username: "ada", password: "Secret1!" },
      file: new File(["x"], "resume.pdf"),
    });
    expect(sanitized.account.password).toBeUndefined();
    expect(sanitized.userInfo.password).toBeUndefined();
    expect(sanitized.file).toBeNull();
    expect(sanitized.goal).toBe("get-hired");
  });

  it("round-trips step and data through sessionStorage", () => {
    writeOnboardingCompletionRecovery({
      currentStep: "skills",
      data: { goal: "get-hired", skills: ["react"] },
    });
    const restored = readOnboardingCompletionRecovery();
    expect(restored?.currentStep).toBe("skills");
    expect(restored?.data.goal).toBe("get-hired");
    expect(restored?.data.skills).toEqual(["react"]);
    clearOnboardingCompletionRecovery();
    expect(readOnboardingCompletionRecovery()).toBeNull();
  });

  it("maps a saved complete step back to userInfo", () => {
    sessionStorage.setItem(
      "onboardingCompletionRecovery",
      JSON.stringify({
        savedAt: Date.now(),
        currentStep: "complete",
        data: { userInfo: { username: "ada" } },
      })
    );
    expect(readOnboardingCompletionRecovery()?.currentStep).toBe("userInfo");
  });
});
