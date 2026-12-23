import { sanitizeCssBackgroundImageUrl } from "../../cssBackgroundImageUrl";

const SAFE_PNG = "data:image/png;base64,abcd1234";

describe("sanitizeCssBackgroundImageUrl", () => {
  it.each([
    ["https absolute", "https://cdn.example.test/bg.jpg", 'url("https://cdn.example.test/bg.jpg")'],
    ["http absolute", "http://cdn.example.test/bg.jpg", 'url("http://cdn.example.test/bg.jpg")'],
    ["same-site path", "/assets/banner.png", 'url("/assets/banner.png")'],
    ["base64 raster", SAFE_PNG, `url("${SAFE_PNG}")`],
  ])("accepts %s", (_label, input, expected) => {
    expect(sanitizeCssBackgroundImageUrl(input)).toBe(expected);
  });

  it.each([
    ['CSS breakout', 'https://ok.test/a.png) ; background: red; ('],
    ["double quote", 'https://evil.test/x"onerror=1.jpg'],
    ["single quote", "https://evil.test/x'onerror=1.jpg"],
    ["backslash", "https://evil.test/x\\evil.jpg"],
    ["whitespace", "https://evil.test/a b.png"],
    ["javascript", "javascript:alert(1)"],
    ["vbscript", "vbscript:msgbox(1)"],
    ["file", "file:///etc/passwd"],
    ["blob", "blob:https://origin.test/uuid"],
    ["protocol-relative", "//evil.test/x.png"],
    ["encoded traversal", "/.%2e/secret.png"],
    ["encoded traversal alt", "/%2e./secret.png"],
    ["svg data", "data:image/svg+xml,<svg/>"],
    ["non-raster data", "data:text/html,<x/>"],
    ["non-string", 42],
    ["null", null],
  ])("rejects %s", (_label, input) => {
    expect(sanitizeCssBackgroundImageUrl(input)).toBeNull();
  });
});