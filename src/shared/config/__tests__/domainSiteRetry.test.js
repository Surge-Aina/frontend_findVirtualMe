import { isDomainSiteRetryEnabled } from "../domainSiteRetry";

describe("domainSiteRetry config", () => {
  it("is false unless FEATURE_DOMAIN_SITE_RETRY_ENABLED is exactly true", () => {
    expect(isDomainSiteRetryEnabled({})).toBe(false);
    expect(isDomainSiteRetryEnabled({ FEATURE_DOMAIN_SITE_RETRY_ENABLED: "" })).toBe(false);
    expect(isDomainSiteRetryEnabled({ FEATURE_DOMAIN_SITE_RETRY_ENABLED: "false" })).toBe(false);
    expect(isDomainSiteRetryEnabled({ FEATURE_DOMAIN_SITE_RETRY_ENABLED: "TRUE" })).toBe(false);
    expect(isDomainSiteRetryEnabled({ FEATURE_DOMAIN_SITE_RETRY_ENABLED: "true" })).toBe(true);
  });
});
