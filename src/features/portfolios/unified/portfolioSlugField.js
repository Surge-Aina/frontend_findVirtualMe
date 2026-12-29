const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,48}[a-z0-9])?$/;

const RESERVED_SLUGS = new Set([
  "api",
  "admin",
  "login",
  "signup",
  "dashboard",
  "www",
  "mcp",
  "oauth",
  "docs",
  "developers",
  "settings",
  "static",
  "assets",
]);

/** Allow letters, numbers, and hyphens while typing (no edge normalization). */
export function sanitizePortfolioSlugTyping(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "")
    .slice(0, 50);
}

export function normalizePortfolioSlugInput(raw) {
  return sanitizePortfolioSlugTyping(raw)
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validatePortfolioSlug(slug) {
  const normalized = normalizePortfolioSlugInput(slug);
  if (!normalized) {
    return { valid: false, normalized: "", message: "Enter a public address for your site." };
  }
  if (!SLUG_PATTERN.test(normalized)) {
    return {
      valid: false,
      normalized,
      message: "Use 2–50 lowercase letters, numbers, and hyphens (no leading or trailing hyphen).",
    };
  }
  if (RESERVED_SLUGS.has(normalized)) {
    return { valid: false, normalized, message: "That address is reserved. Choose another." };
  }
  return { valid: true, normalized, message: "" };
}

export function portfolioSlugPublicUrl(slug, { protocol = "https:" } = {}) {
  const { valid, normalized } = validatePortfolioSlug(slug);
  if (!valid) return null;
  return `${protocol}//${normalized}.findvirtual.me`;
}