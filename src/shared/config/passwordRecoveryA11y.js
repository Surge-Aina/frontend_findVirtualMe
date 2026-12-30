/** When FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED is exactly "true", forgot/reset password and login recovery links get accessibility enhancements. */
export function isPasswordRecoveryA11yEnabled(env = import.meta.env) {
  return String(env?.FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED || "") === "true";
}
