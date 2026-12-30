import { isImageFieldEditRecoveryEnabled } from "../imageFieldEditRecoveryFlag";

describe("FEATURE_IMAGE_FIELD_EDIT_RECOVERY_ENABLED", () => {
  const key = "FEATURE_IMAGE_FIELD_EDIT_RECOVERY_ENABLED";

  it("is false unless the env flag is exactly true", () => {
    expect(isImageFieldEditRecoveryEnabled({ [key]: undefined })).toBe(false);
    expect(isImageFieldEditRecoveryEnabled({ [key]: "false" })).toBe(false);
    expect(isImageFieldEditRecoveryEnabled({ [key]: "TRUE" })).toBe(false);
    expect(isImageFieldEditRecoveryEnabled({ [key]: "true" })).toBe(true);
  });
});