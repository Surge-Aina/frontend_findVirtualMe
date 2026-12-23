/**
 * @jest-environment jsdom
 */
import {
  sanitizeLegacyHtml,
  sanitizeLegacyInboxMessageHtml,
} from "../sanitizeLegacyHtml";

const SAFE_HTML =
  '<h2>Title</h2><p>Hello <strong>world</strong></p><ul><li>One</li></ul>' +
  '<a href="https://example.test">link</a>';

const DANGEROUS_HTML =
  '<script>alert(1)</script><p>Keep</p>' +
  '<img src=x onerror=alert(1)>' +
  '<a href="javascript:alert(1)">click</a>' +
  '<svg onload=alert(1)></svg>' +
  '<iframe srcdoc="<script>alert(1)</script>"></iframe>';

describe("sanitizeLegacyHtml", () => {
  const prev = import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED;

  afterEach(() => {
    import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED = prev;
  });

  describe("flag off (legacy parity)", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED = "";
    });

    it("returns the same string reference for unchanged HTML", () => {
      const raw = DANGEROUS_HTML;
      expect(sanitizeLegacyHtml(raw)).toBe(raw);
    });

    it("passes through nullish coalescing only when flag is on", () => {
      expect(sanitizeLegacyHtml(undefined)).toBe(undefined);
      expect(sanitizeLegacyHtml(null)).toBe(null);
    });

    it("leaves inbox message HTML untouched", () => {
      const message = { html: DANGEROUS_HTML };
      expect(sanitizeLegacyInboxMessageHtml(message)).toBe(DANGEROUS_HTML);
    });
  });

  describe("flag on (DOMPurify)", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED = "true";
    });

    it("preserves safe rich HTML", () => {
      const cleaned = sanitizeLegacyHtml(SAFE_HTML);
      expect(cleaned).toContain("<p>");
      expect(cleaned).toContain("<strong>");
      expect(cleaned).toContain("<ul>");
      expect(cleaned).toContain("<li>");
      expect(cleaned).toContain('href="https://example.test"');
      expect(cleaned).toContain("Hello");
    });

    it("strips scripts, event handlers, javascript URLs, and srcdoc iframes", () => {
      const cleaned = sanitizeLegacyHtml(DANGEROUS_HTML);
      expect(cleaned.toLowerCase()).not.toContain("<script");
      expect(cleaned).not.toMatch(/onerror\s*=/i);
      expect(cleaned).not.toMatch(/onload\s*=/i);
      expect(cleaned).not.toContain("javascript:");
      expect(cleaned).not.toContain("srcdoc");
      expect(cleaned).toContain("Keep");
    });

    it("sanitizes inbox HTML bodies and text fallback", () => {
      const fromHtml = sanitizeLegacyInboxMessageHtml({ html: DANGEROUS_HTML });
      expect(fromHtml.toLowerCase()).not.toContain("<script");

      const fromText = sanitizeLegacyInboxMessageHtml({ text: "plain\nline" });
      expect(fromText).toContain("<pre>");
      expect(fromText).toContain("plain");
    });
  });
});