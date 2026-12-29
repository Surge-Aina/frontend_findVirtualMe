/** When FEATURE_DOMAIN_MANAGEMENT_RECOVERY_ENABLED is exactly "true", domain management shows recoverable loads and clearer status. */
export function isDomainManagementRecoveryEnabled(env = import.meta.env) {
  return String(env?.FEATURE_DOMAIN_MANAGEMENT_RECOVERY_ENABLED || "") === "true";
}