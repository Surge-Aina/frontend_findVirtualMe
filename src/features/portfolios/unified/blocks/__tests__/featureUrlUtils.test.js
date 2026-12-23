import {
  clampQrSize,
  resolveQrEncodeTarget,
  sanitizeHeroCtaHref,
  sanitizeImageSrc,
  sanitizeHttpHref,
  sanitizeHttpOrSameSitePath,
  validateSameSitePath,
} from "../featureUrlUtils";

describe("featureUrlUtils", () => {
  it("sanitizeHttpHref normalizes uppercase HTTPS scheme", () => {
    expect(sanitizeHttpHref("HTTPS://EXAMPLE.TEST/a")).toBe("https://example.test/a");
  });

  it("sanitizeHttpHref rejects non-http(s) schemes and protocol-relative URLs", () => {
    expect(sanitizeHttpHref("ftp://files.example.test/a")).toBeNull();
    expect(sanitizeHttpHref("//evil.test")).toBeNull();
    expect(sanitizeHttpHref("javascript:alert(1)")).toBeNull();
  });

  it("sanitizeHttpHref rejects host-less https URLs", () => {
    expect(sanitizeHttpHref("https://")).toBeNull();
  });

  it("sanitizeHttpHref prepends https only for scheme-less hosts", () => {
    expect(sanitizeHttpHref("example.test/page")).toBe("https://example.test/page");
    expect(sanitizeHttpHref("/relative-only")).toBeNull();
  });

  it("sanitizeHttpOrSameSitePath allows https and same-site paths", () => {
    expect(sanitizeHttpOrSameSitePath("https://cdn.example.test/x.jpg")).toBe(
      "https://cdn.example.test/x.jpg"
    );
    expect(sanitizeHttpOrSameSitePath("/blog/welcome")).toBe("/blog/welcome");
  });

  it("sanitizeHttpOrSameSitePath blocks javascript, data, and vbscript", () => {
    expect(sanitizeHttpOrSameSitePath("javascript:alert(1)")).toBeNull();
    expect(sanitizeHttpOrSameSitePath("data:text/plain,x")).toBeNull();
    expect(sanitizeHttpOrSameSitePath("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeHttpOrSameSitePath("/a/../b")).toBeNull();
  });

  it("validateSameSitePath rejects dot-segment and mixed-encoding traversal", () => {
    expect(validateSameSitePath("/a/../b")).toBe(false);
    expect(validateSameSitePath("/.%2e/private")).toBe(false);
    expect(validateSameSitePath("/%2e./x")).toBe(false);
    expect(validateSameSitePath("/welcome")).toBe(true);
    expect(validateSameSitePath("/my%2Efile.pdf")).toBe(true);
    expect(validateSameSitePath("/docs/v1.2/guide?tab=1#section")).toBe(true);
  });

  it("sanitizeImageSrc allows safe image sources and rejects unsafe input", () => {
    expect(sanitizeImageSrc("https://cdn.example.test/a.png")).toBe("https://cdn.example.test/a.png");
    expect(sanitizeImageSrc("/images/pic.png")).toBe("/images/pic.png");
    expect(sanitizeImageSrc("data:image/png;base64,ab")).toBe("data:image/png;base64,ab");
    expect(sanitizeImageSrc("javascript:alert(1)")).toBe("");
    expect(sanitizeImageSrc("data:image/svg+xml,<svg/>")).toBe("");
    expect(sanitizeImageSrc("//evil.test/x")).toBe("");
  });

  it("sanitizeHeroCtaHref allows safe schemes and blocks unsafe input", () => {
    expect(sanitizeHeroCtaHref("#contact")).toBe("#contact");
    expect(sanitizeHeroCtaHref("mailto:hello@example.test")).toBe("mailto:hello@example.test");
    expect(sanitizeHeroCtaHref("tel:+15550001111")).toBe("tel:+15550001111");
    expect(sanitizeHeroCtaHref("https://cta.example.test/a")).toBe("https://cta.example.test/a");
    expect(sanitizeHeroCtaHref("javascript:alert(1)")).toBeNull();
    expect(sanitizeHeroCtaHref("/.%2e/x")).toBeNull();
    expect(sanitizeHeroCtaHref("mailto:bad\n@example.test")).toBeNull();
    expect(sanitizeHeroCtaHref("mailto:a%0d%0abcc:x@example.test")).toBeNull();
    expect(sanitizeHeroCtaHref("tel:%0a123")).toBeNull();
  });

  it("resolveQrEncodeTarget uses site URL when target empty", () => {
    const value = resolveQrEncodeTarget("", () => "https://site.test/view/abc");
    expect(value).toBe("https://site.test/view/abc");
  });

  it("resolveQrEncodeTarget rejects dangerous absolute targets", () => {
    expect(resolveQrEncodeTarget("javascript:alert(1)", () => "https://site.test")).toBe("");
    expect(resolveQrEncodeTarget("ftp://bad.example", () => "https://site.test")).toBe("");
    expect(resolveQrEncodeTarget("data:text/plain,hi", () => "https://site.test")).toBe("");
  });

  it("resolveQrEncodeTarget rejects invalid same-site paths", () => {
    expect(resolveQrEncodeTarget("/a/../b", () => "https://site.test/p/1")).toBe("");
  });

  it("resolveQrEncodeTarget resolves same-site paths against window origin", () => {
    expect(resolveQrEncodeTarget("/welcome", () => "https://site.test/p/1")).toBe(
      `${window.location.origin}/welcome`
    );
  });

  it("clampQrSize keeps values within 64–512", () => {
    expect(clampQrSize(32)).toBe(64);
    expect(clampQrSize(900)).toBe(512);
    expect(clampQrSize(180)).toBe(180);
  });
});