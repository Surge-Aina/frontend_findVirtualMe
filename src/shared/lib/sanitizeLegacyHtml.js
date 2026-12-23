import DOMPurify from "dompurify";
import { isSanitizeLegacyHtmlEnabled } from "@/shared/config/sanitizeLegacyHtmlFlag";

/**
 * When VITE_SANITIZE_LEGACY_HTML_ENABLED is off, returns input unchanged (legacy parity).
 * When on, sanitizes with the HTML profile (safe rich text, no scripts/event handlers).
 */
export function sanitizeLegacyHtml(html) {
  if (!isSanitizeLegacyHtmlEnabled()) {
    return html;
  }
  return DOMPurify.sanitize(String(html ?? ""), { USE_PROFILES: { html: true } });
}

/** Stored HTML body for email MVP inbox (html or text fallback). */
export function sanitizeLegacyInboxMessageHtml(message) {
  const raw = message?.html || `<pre>${message?.text || ""}</pre>`;
  return sanitizeLegacyHtml(raw);
}