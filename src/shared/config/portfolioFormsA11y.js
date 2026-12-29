/** When VITE_PORTFOLIO_FORMS_A11Y_ENABLED is exactly "true", unified contact forms and healthcare gallery get accessibility enhancements. */
export function isPortfolioFormsA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_PORTFOLIO_FORMS_A11Y_ENABLED || "") === "true";
}