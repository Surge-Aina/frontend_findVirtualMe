import { validateSameSitePath } from "./blocks/featureUrlUtils";

/* eslint-disable no-control-regex */
const CONTROL_CHARS = /[\x00-\x1f\x7f]/;
const CSS_BREAKOUT_CHARS = /['"()\\\s]/;
const FORBIDDEN_SCHEME = /^(javascript:|vbscript:|file:|blob:)/i;
const SAFE_RASTER_DATA_IMAGE =
  /^data:image\/(?:png|jpeg|jpg|gif|webp|avif|bmp|ico);base64,[a-z0-9+/]+=*$/i;
const ENCODED_PATH_TRAVERSAL_MARKERS = [
  /%2e%2e/i,
  /%252e%252e/i,
  /\.\.%2f/i,
  /\.\.%5c/i,
  /%2e%2e%2f/i,
  /%2e%2e%5c/i,
  /\/\.%2e\//i,
  /\/%2e\.\//i,
];

function hasEncodedTraversalMarkers(pathPart) {
  const lower = String(pathPart).toLowerCase();
  for (const marker of ENCODED_PATH_TRAVERSAL_MARKERS) {
    if (marker.test(lower)) return true;
  }
  return false;
}

function rejectRawForCss(raw) {
  if (raw === undefined || raw === null) return true;
  if (typeof raw !== "string") return true;
  if (CONTROL_CHARS.test(raw) || CSS_BREAKOUT_CHARS.test(raw)) return true;
  return false;
}

function safeUrlForCssBackground(trimmed) {
  if (!trimmed || FORBIDDEN_SCHEME.test(trimmed) || trimmed.startsWith("//")) {
    return null;
  }

  if (/^data:/i.test(trimmed)) {
    if (/^data:image\/svg\+xml/i.test(trimmed)) return null;
    return SAFE_RASTER_DATA_IMAGE.test(trimmed) ? trimmed : null;
  }

  if (trimmed.startsWith("/")) {
    if (hasEncodedTraversalMarkers(trimmed)) return null;
    return validateSameSitePath(trimmed) ? trimmed : null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
      if (hasEncodedTraversalMarkers(parsed.pathname)) return null;
      return trimmed;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * @param {unknown} raw
 * @returns {string|null} quoted CSS `url("...")` or null when invalid
 */
export function sanitizeCssBackgroundImageUrl(raw) {
  if (rejectRawForCss(raw)) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const safe = safeUrlForCssBackground(trimmed);
  if (!safe) return null;
  return `url("${safe}")`;
}