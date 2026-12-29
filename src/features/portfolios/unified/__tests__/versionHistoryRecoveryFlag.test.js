import { isVersionHistoryRecoveryEnabled } from "../versionHistoryRecoveryFlag";

describe("isVersionHistoryRecoveryEnabled", () => {
  it("is false by default", () => {
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "" })).toBe(
      false
    );
    expect(isVersionHistoryRecoveryEnabled({})).toBe(false);
  });

  it("is true only when env is exactly true (case insensitive)", () => {
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "true" })).toBe(
      true
    );
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "TRUE" })).toBe(
      true
    );
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "1" })).toBe(
      false
    );
  });
});