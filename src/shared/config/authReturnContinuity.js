/** When FEATURE_AUTH_RETURN_CONTINUITY_ENABLED is exactly "true", login/signup preserve return destinations across flows. */
export function isAuthReturnContinuityEnabled(env = import.meta.env) {
  return String(env?.FEATURE_AUTH_RETURN_CONTINUITY_ENABLED || "") === "true";
}
