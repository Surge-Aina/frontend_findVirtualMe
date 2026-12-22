/** Gate DOMPurify for legacy stored HTML (blog posts, email inbox). */
export function isSanitizeLegacyHtmlEnabled(env = import.meta.env) {
  return String(env.VITE_SANITIZE_LEGACY_HTML_ENABLED || "") === "true";
}