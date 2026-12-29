/** When VITE_SANITIZE_LEGACY_PORTFOLIO_LINKS_ENABLED is exactly "true", legacy PM/DS templates sanitize outbound links. */
export function isSanitizeLegacyPortfolioLinksEnabled(env = import.meta.env) {
  return String(env?.VITE_SANITIZE_LEGACY_PORTFOLIO_LINKS_ENABLED || "") === "true";
}