/** When VITE_PORTFOLIO_WIDGETS_A11Y_ENABLED is exactly "true", Contact Me and QR widgets get a11y enhancements. */
export function isPortfolioWidgetsA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_PORTFOLIO_WIDGETS_A11Y_ENABLED || "") === "true";
}