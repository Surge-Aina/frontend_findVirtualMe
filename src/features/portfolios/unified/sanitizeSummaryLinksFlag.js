/** Gate resume link sanitization in SummaryBlock. */
export function isSanitizeSummaryLinksEnabled(env = import.meta.env) {
  return String(env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED || "") === "true";
}