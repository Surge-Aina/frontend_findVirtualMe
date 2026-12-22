/** Owner version diff UI (pairs with backend FEATURE_VERSION_DIFF_ENABLED). */
export function isVersionDiffEnabled(env = import.meta.env) {
  return String(env.VITE_VERSION_DIFF_ENABLED || "").toLowerCase() === "true";
}