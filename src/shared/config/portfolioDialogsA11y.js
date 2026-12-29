/** When VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED is exactly "true", gallery lightbox and blog dialog get keyboard/focus behavior. */
export function isPortfolioDialogsA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED || "") === "true";
}