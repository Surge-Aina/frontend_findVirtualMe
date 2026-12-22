/** Editor UI gate for static site ZIP export (pairs with backend FEATURE_CODE_EXPORT_ENABLED). */
export function isCodeExportEnabled(env = import.meta.env) {
  return String(env.VITE_CODE_EXPORT_ENABLED || "") === "true";
}