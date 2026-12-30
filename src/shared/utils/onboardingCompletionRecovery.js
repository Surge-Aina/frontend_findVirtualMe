const STORAGE_KEY = "onboardingCompletionRecovery";
const TTL_MS = 24 * 60 * 60 * 1000;

export function sanitizeOnboardingDataForStorage(data) {
  if (!data || typeof data !== "object") return data;
  const account =
    data.account && typeof data.account === "object"
      ? { ...data.account, password: undefined }
      : data.account;
  const userInfo =
    data.userInfo && typeof data.userInfo === "object"
      ? { ...data.userInfo, password: undefined }
      : data.userInfo;
  return {
    ...data,
    account: account ?? null,
    userInfo: userInfo ?? null,
    file: null,
  };
}

export function readOnboardingCompletionRecovery() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > TTL_MS) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (typeof parsed.currentStep !== "string" || !parsed.data) return null;
    const currentStep = parsed.currentStep === "complete" ? "userInfo" : parsed.currentStep;
    return { currentStep, data: parsed.data };
  } catch {
    return null;
  }
}

export function writeOnboardingCompletionRecovery(snapshot) {
  if (!snapshot?.currentStep || snapshot.currentStep === "complete") return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        currentStep: snapshot.currentStep,
        data: sanitizeOnboardingDataForStorage(snapshot.data),
      })
    );
  } catch {
    // ignore
  }
}

export function clearOnboardingCompletionRecovery() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
