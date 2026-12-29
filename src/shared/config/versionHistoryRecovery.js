/** When FEATURE_VERSION_HISTORY_RECOVERY_ENABLED is exactly "true", version history gets load retry, stale guards, and undo restore. */
export function isVersionHistoryRecoveryEnabled(env = import.meta.env) {
  return String(env?.FEATURE_VERSION_HISTORY_RECOVERY_ENABLED || "") === "true";
}