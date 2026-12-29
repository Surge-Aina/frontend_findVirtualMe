import { isPortfolioDialogsA11yEnabled } from "../portfolioDialogsA11y";

describe("portfolioDialogsA11y", () => {
  it("is false unless VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED is exactly true", () => {
    expect(isPortfolioDialogsA11yEnabled({})).toBe(false);
    expect(isPortfolioDialogsA11yEnabled({ VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED: "" })).toBe(false);
    expect(isPortfolioDialogsA11yEnabled({ VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED: "false" })).toBe(false);
    expect(isPortfolioDialogsA11yEnabled({ VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED: "TRUE" })).toBe(false);
    expect(isPortfolioDialogsA11yEnabled({ VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED: "1" })).toBe(false);
    expect(isPortfolioDialogsA11yEnabled({ VITE_PORTFOLIO_DIALOGS_A11Y_ENABLED: "true" })).toBe(true);
  });
});