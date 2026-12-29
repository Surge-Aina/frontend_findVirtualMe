import { isDomainManagementRecoveryEnabled } from "../domainManagementRecovery";

describe("domainManagementRecovery config", () => {
  const key = "FEATURE_DOMAIN_MANAGEMENT_RECOVERY_ENABLED";

  it("is true only when the env value is exactly true", () => {
    expect(isDomainManagementRecoveryEnabled({ [key]: undefined })).toBe(false);
    expect(isDomainManagementRecoveryEnabled({ [key]: "false" })).toBe(false);
    expect(isDomainManagementRecoveryEnabled({ [key]: "TRUE" })).toBe(false);
    expect(isDomainManagementRecoveryEnabled({ [key]: "true" })).toBe(true);
  });
});