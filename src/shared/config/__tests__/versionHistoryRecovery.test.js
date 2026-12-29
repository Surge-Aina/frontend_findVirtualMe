import { isVersionHistoryRecoveryEnabled } from "../versionHistoryRecovery";

describe("versionHistoryRecovery config", () => {
  it("is false unless FEATURE_VERSION_HISTORY_RECOVERY_ENABLED is exactly true", () => {
    expect(isVersionHistoryRecoveryEnabled({})).toBe(false);
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "false" })).toBe(
      false
    );
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "TRUE" })).toBe(
      false
    );
    expect(isVersionHistoryRecoveryEnabled({ FEATURE_VERSION_HISTORY_RECOVERY_ENABLED: "true" })).toBe(
      true
    );
  });
});