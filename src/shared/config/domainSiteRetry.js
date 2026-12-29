/** When FEATURE_DOMAIN_SITE_RETRY_ENABLED is exactly "true", custom-domain load failures show a retry action. */
export function isDomainSiteRetryEnabled(env = import.meta.env) {
  return String(env?.FEATURE_DOMAIN_SITE_RETRY_ENABLED || "") === "true";
}
