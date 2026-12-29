import {
  legacyPortfolioHref,
  legacyPortfolioLinkRel,
  resolveLegacyPortfolioLink,
} from "../sanitizeLegacyPortfolioLink";

jest.mock("@/shared/config/sanitizeLegacyPortfolioLinks", () => ({
  isSanitizeLegacyPortfolioLinksEnabled: jest.fn(),
}));

const { isSanitizeLegacyPortfolioLinksEnabled } = require("@/shared/config/sanitizeLegacyPortfolioLinks");

describe("sanitizeLegacyPortfolioLink", () => {
  beforeEach(() => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReset();
  });

  it("returns raw href when the flag is off", () => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(false);
    expect(legacyPortfolioHref("javascript:alert(1)")).toBe("javascript:alert(1)");
    expect(resolveLegacyPortfolioLink("//evil.example.test").render).toBe(true);
    expect(legacyPortfolioLinkRel("https://a.example.test", undefined)).toBeUndefined();
  });

  it("blocks dangerous schemes and normalizes bare domains when the flag is on", () => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(true);
    expect(legacyPortfolioHref("javascript:alert(1)")).toBeNull();
    expect(legacyPortfolioHref("data:text/plain,x")).toBeNull();
    expect(legacyPortfolioHref("//evil.example.test")).toBeNull();
    expect(legacyPortfolioHref("https://safe.example.test/path")).toBe(
      "https://safe.example.test/path"
    );
    expect(legacyPortfolioHref("example.test/profile")).toBe("https://example.test/profile");
    expect(legacyPortfolioHref("mailto:user@example.test")).toBe("mailto:user@example.test");
    expect(legacyPortfolioLinkRel("https://safe.example.test", undefined)).toBe(
      "noopener noreferrer"
    );
  });

  it("resolveLegacyPortfolioLink hides invalid urls when the flag is on", () => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(true);
    expect(resolveLegacyPortfolioLink("vbscript:msgbox(1)").render).toBe(false);
    expect(resolveLegacyPortfolioLink("https://github.com/org").render).toBe(true);
  });
});