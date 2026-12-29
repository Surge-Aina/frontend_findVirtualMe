import { isPortfolioFormsA11yEnabled } from "../portfolioFormsA11y";

describe("portfolioFormsA11y flag", () => {
  it("is false unless VITE_PORTFOLIO_FORMS_A11Y_ENABLED is exactly true", () => {
    expect(isPortfolioFormsA11yEnabled({})).toBe(false);
    expect(isPortfolioFormsA11yEnabled({ VITE_PORTFOLIO_FORMS_A11Y_ENABLED: "false" })).toBe(false);
    expect(isPortfolioFormsA11yEnabled({ VITE_PORTFOLIO_FORMS_A11Y_ENABLED: "TRUE" })).toBe(false);
    expect(isPortfolioFormsA11yEnabled({ VITE_PORTFOLIO_FORMS_A11Y_ENABLED: "true" })).toBe(true);
  });
});