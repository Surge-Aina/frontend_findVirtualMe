import { isPortfolioWidgetsA11yEnabled } from "../portfolioWidgetsA11y";

describe("portfolioWidgetsA11y config", () => {
  it("is false unless VITE_PORTFOLIO_WIDGETS_A11Y_ENABLED is exactly true", () => {
    expect(isPortfolioWidgetsA11yEnabled({})).toBe(false);
    expect(isPortfolioWidgetsA11yEnabled({ VITE_PORTFOLIO_WIDGETS_A11Y_ENABLED: "TRUE" })).toBe(false);
    expect(isPortfolioWidgetsA11yEnabled({ VITE_PORTFOLIO_WIDGETS_A11Y_ENABLED: "true" })).toBe(true);
  });
});