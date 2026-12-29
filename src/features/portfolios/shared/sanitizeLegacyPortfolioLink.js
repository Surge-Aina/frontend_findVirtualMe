import { isSanitizeLegacyPortfolioLinksEnabled } from "@/shared/config/sanitizeLegacyPortfolioLinks";
import {
  sanitizeHttpOrSameSitePath,
  sanitizeHeroCtaHref,
} from "@/features/portfolios/unified/blocks/featureUrlUtils";

/**
 * Sanitizes legacy template href values when the feature flag is on.
 * When off, returns the raw href unchanged for DOM parity with main.
 */
export function legacyPortfolioHref(href) {
  if (!isSanitizeLegacyPortfolioLinksEnabled()) {
    return href === undefined || href === null ? href : href;
  }
  if (href === undefined || href === null) return null;
  const raw = String(href).trim();
  if (!raw) return null;
  if (raw === "/") return "/";

  if (/^mailto:/i.test(raw) || /^tel:/i.test(raw) || raw.startsWith("#")) {
    return sanitizeHeroCtaHref(raw);
  }

  return sanitizeHttpOrSameSitePath(raw);
}

/** Adds noopener/noreferrer for external http(s) links when the flag is on. */
export function legacyPortfolioLinkRel(href, existingRel) {
  if (!isSanitizeLegacyPortfolioLinksEnabled()) {
    return existingRel;
  }
  const safe = legacyPortfolioHref(href);
  if (!safe || !/^https?:/i.test(safe)) {
    return existingRel;
  }
  const parts = new Set(
    String(existingRel || "")
      .split(/\s+/)
      .filter(Boolean)
  );
  parts.add("noopener");
  parts.add("noreferrer");
  return [...parts].join(" ");
}

/**
 * @returns {{ render: boolean, href?: string, rel?: string }}
 */
export function resolveLegacyPortfolioLink(href, existingRel) {
  if (!isSanitizeLegacyPortfolioLinksEnabled()) {
    return { render: true, href, rel: existingRel };
  }
  if (href === undefined || href === null || href === "") {
    return { render: false };
  }
  const safe = legacyPortfolioHref(href);
  if (!safe) {
    return { render: false };
  }
  return {
    render: true,
    href: safe,
    rel: legacyPortfolioLinkRel(href, existingRel),
  };
}

/** Matches main `value && <a>` guards when the flag is off. */
export function legacyPortfolioLinkShows(href, resolved) {
  if (!isSanitizeLegacyPortfolioLinksEnabled()) {
    return Boolean(href);
  }
  return resolved.render;
}

/**
 * Flag off: same as `{href && children(href, rel)}` (falsy `0` renders as text `0`).
 * Flag on: renders children only when resolved.render.
 */
export function legacyPortfolioLinkBranch(href, resolved, children) {
  if (!isSanitizeLegacyPortfolioLinksEnabled()) {
    return href && children(href, resolved.rel);
  }
  if (!resolved.render) {
    return null;
  }
  return children(resolved.href, resolved.rel);
}

/** Matches main project modal links (always render row entries) when the flag is off. */
export function legacyPortfolioModalLinkShows(resolved) {
  if (!isSanitizeLegacyPortfolioLinksEnabled()) {
    return true;
  }
  return resolved.render;
}