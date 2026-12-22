import * as lazyPages from "../lazyPages";

const LAZY = Symbol.for("react.lazy");

describe("lazyPages", () => {
  it("exports React.lazy components for heavy routes", () => {
    expect(lazyPages.ApiReferencePage.$$typeof).toBe(LAZY);
    expect(lazyPages.CleaningPage.$$typeof).toBe(LAZY);
    expect(lazyPages.PortfolioEditor.$$typeof).toBe(LAZY);
    expect(lazyPages.DeveloperPortalLayout.$$typeof).toBe(LAZY);
  });
});