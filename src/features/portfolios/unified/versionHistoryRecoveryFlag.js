/** Pre-revert draft recovery UI (pairs with backend FEATURE_VERSION_REVERT_BACKUP_ENABLED). */
export function isVersionHistoryRecoveryEnabled(env = import.meta.env) {
  return String(env.FEATURE_VERSION_HISTORY_RECOVERY_ENABLED || "").toLowerCase() === "true";
}