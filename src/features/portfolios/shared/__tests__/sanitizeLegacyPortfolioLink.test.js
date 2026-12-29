import {
  legacyPortfolioHref,
  legacyPortfolioLinkBranch,
  legacyPortfolioLinkRel,
  legacyPortfolioLinkShows,
  legacyPortfolioModalLinkShows,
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

  describe("flag off", () => {
    beforeEach(() => {
      isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(false);
    });

    it("returns raw href when the flag is off", () => {
      expect(legacyPortfolioHref("javascript:alert(1)")).toBe("javascript:alert(1)");
      expect(legacyPortfolioLinkRel("https://a.example.test", undefined)).toBeUndefined();
    });

    it.each([null, undefined, "", false, 0])(
      "resolveLegacyPortfolioLink preserves href %p with render true",
      (href) => {
        const resolved = resolveLegacyPortfolioLink(href, "noopener noreferrer");
        expect(resolved).toEqual({ render: true, href, rel: "noopener noreferrer" });
      }
    );

    it("legacyPortfolioLinkShows matches boolean guards for icon rows", () => {
      expect(legacyPortfolioLinkShows(null, resolveLegacyPortfolioLink(null))).toBe(false);
      expect(legacyPortfolioLinkShows("", resolveLegacyPortfolioLink(""))).toBe(false);
      expect(legacyPortfolioLinkShows(false, resolveLegacyPortfolioLink(false))).toBe(false);
      expect(legacyPortfolioLinkShows(0, resolveLegacyPortfolioLink(0))).toBe(false);
      expect(
        legacyPortfolioLinkShows("https://a.example.test", resolveLegacyPortfolioLink("https://a.example.test"))
      ).toBe(true);
    });

    it("legacyPortfolioLinkBranch matches main value && anchor for falsy github values", () => {
      const anchor = (href) => ({ href, tag: "a" });
      expect(legacyPortfolioLinkBranch(0, resolveLegacyPortfolioLink(0), anchor)).toBe(0);
      expect(legacyPortfolioLinkBranch(null, resolveLegacyPortfolioLink(null), anchor)).toBe(null);
      expect(legacyPortfolioLinkBranch(undefined, resolveLegacyPortfolioLink(undefined), anchor)).toBe(
        undefined
      );
      expect(legacyPortfolioLinkBranch("", resolveLegacyPortfolioLink(""), anchor)).toBe("");
      expect(legacyPortfolioLinkBranch(false, resolveLegacyPortfolioLink(false), anchor)).toBe(false);
      expect(legacyPortfolioLinkBranch("https://a.example.test", resolveLegacyPortfolioLink("https://a.example.test"), anchor)).toEqual({
        href: "https://a.example.test",
        tag: "a",
      });
    });

    it("legacyPortfolioModalLinkShows always true for modal rows", () => {
      expect(legacyPortfolioModalLinkShows(resolveLegacyPortfolioLink(null))).toBe(true);
      expect(legacyPortfolioModalLinkShows(resolveLegacyPortfolioLink(""))).toBe(true);
    });
  });

  describe("flag on", () => {
    beforeEach(() => {
      isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(true);
    });

    it("blocks dangerous schemes and normalizes bare domains when the flag is on", () => {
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

    it("allows same-site root path /", () => {
      expect(legacyPortfolioHref("/")).toBe("/");
      expect(resolveLegacyPortfolioLink("/").render).toBe(true);
      expect(resolveLegacyPortfolioLink("/").href).toBe("/");
    });

    it("resolveLegacyPortfolioLink hides invalid urls when the flag is on", () => {
      expect(resolveLegacyPortfolioLink("vbscript:msgbox(1)").render).toBe(false);
      expect(resolveLegacyPortfolioLink("https://github.com/org").render).toBe(true);
      expect(resolveLegacyPortfolioLink(null).render).toBe(false);
      expect(resolveLegacyPortfolioLink("").render).toBe(false);
    });
  });
});