const FORBIDDEN_QR_PREFIXES = /^(javascript:|data:|vbscript:)/i;
const SCHEME_PREFIX = /^[a-z][a-z0-9+.-]*:/i;
const PATH_SEGMENT = /^[a-zA-Z0-9_.~%-]*$/;
const PATH_QUERY = /^[a-zA-Z0-9&=%_.~+-]*$/;
const PATH_FRAGMENT = /^[a-zA-Z0-9_.~%-]*$/;
const ENCODED_SLASH_OR_BACKSLASH = /%(?:2f|5c)/i;
const ENCODED_CRLF = /%(?:0d|0a)/i;
const ENCODED_PATH_TRAVERSAL_MARKERS = [
  /%2e%2e/i,
  /%252e%252e/i,
  /\.\.%2f/i,
  /\.\.%5c/i,
  /%2e%2e%2f/i,
  /%2e%2e%5c/i,
];
/* eslint-disable no-control-regex -- block CRLF / control chars in hero CTA URLs */
const CONTROL_CHARS = /[\x00-\x1f\x7f]/;

function hasControlChars(value) {
  return CONTROL_CHARS.test(String(value ?? ""));
}

function hasEncodedTraversalMarkers(pathPart) {
  const lower = String(pathPart).toLowerCase();
  for (const marker of ENCODED_PATH_TRAVERSAL_MARKERS) {
    if (marker.test(lower)) return true;
  }
  return false;
}

function decodeUrlPathSegment(segment) {
  try {
    return decodeURIComponent(String(segment).replace(/\+/g, " "));
  } catch {
    return null;
  }
}

function decodeUrlPathSegmentDeep(segment) {
  let decoded = String(segment);
  for (let i = 0; i < 4; i += 1) {
    const next = decodeUrlPathSegment(decoded);
    if (next === null) return null;
    if (next === decoded) break;
    decoded = next;
  }
  return decoded;
}

function splitPathQueryHash(path) {
  const hashIdx = path.indexOf("#");
  const withoutHash = hashIdx >= 0 ? path.slice(0, hashIdx) : path;
  const fragment = hashIdx >= 0 ? path.slice(hashIdx + 1) : null;
  const qIdx = withoutHash.indexOf("?");
  const pathPart = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash;
  const query = qIdx >= 0 ? withoutHash.slice(qIdx + 1) : null;
  return { pathPart, query, fragment };
}

/**
 * @param {string} path
 * @returns {boolean}
 */
export function validateSameSitePath(path) {
  if (typeof path !== "string" || path.length > 512) return false;
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (path.length < 2 || path[1] === "/") return false;

  const { pathPart, query, fragment } = splitPathQueryHash(path);
  const pathLower = pathPart.toLowerCase();

  if (hasEncodedTraversalMarkers(pathPart)) return false;
  if (ENCODED_SLASH_OR_BACKSLASH.test(pathLower)) return false;

  const segments = pathPart.split("/").slice(1);
  for (const seg of segments) {
    if (seg === ".." || seg === ".") return false;
    if (ENCODED_SLASH_OR_BACKSLASH.test(seg.toLowerCase())) return false;
    if (!PATH_SEGMENT.test(seg)) return false;
    const decoded = decodeUrlPathSegmentDeep(seg);
    if (decoded === null) return false;
    if (decoded === ".." || decoded === ".") return false;
    if (decoded.includes("/") || decoded.includes("\\")) return false;
  }

  if (query !== null) {
    if (query.length > 512) return false;
    if (!PATH_QUERY.test(query)) return false;
  }
  if (fragment !== null && fragment !== "") {
    if (fragment.length > 512) return false;
    if (!PATH_FRAGMENT.test(fragment)) return false;
  }
  return true;
}

/**
 * @param {string} href
 * @returns {string|null}
 */
/**
 * Allow absolute http(s) URLs or same-site root-relative paths; block dangerous schemes.
 * @param {string} href
 * @returns {string|null}
 */
function sanitizeMailtoOrTel(href, protocol) {
  let parsed;
  try {
    parsed = new URL(href);
  } catch {
    return null;
  }
  if (parsed.protocol !== protocol) return null;
  const normalized = href.trim();
  if (
    hasControlChars(normalized) ||
    ENCODED_CRLF.test(normalized) ||
    FORBIDDEN_QR_PREFIXES.test(normalized)
  ) {
    return null;
  }
  return normalized;
}

/**
 * Hero CTA URLs: http(s), same-site paths, hash anchors, mailto, and tel.
 * @param {string} href
 * @returns {string|null}
 */
const SAFE_RASTER_DATA_IMAGE =
  /^data:image\/(?:png|jpeg|jpg|gif|webp|avif|bmp|ico);base64,[a-z0-9+/]+=*$/i;

/**
 * Image src for block <img> tags: http(s), safe same-site paths, allowed raster data URLs.
 * @returns {string} sanitized src or "" when rejected
 */
export function sanitizeImageSrc(href) {
  if (href === undefined || href === null) return "";
  const raw = String(href);
  const trimmed = raw.trim();
  if (!trimmed || hasControlChars(raw)) return "";

  if (/^data:/i.test(trimmed)) {
    return SAFE_RASTER_DATA_IMAGE.test(trimmed) ? trimmed : "";
  }

  if (FORBIDDEN_QR_PREFIXES.test(trimmed) || trimmed.startsWith("//")) return "";

  if (trimmed.startsWith("/")) {
    return validateSameSitePath(trimmed) ? trimmed : "";
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return trimmed;
    } catch {
      return "";
    }
    return "";
  }

  return "";
}

export function sanitizeHeroCtaHref(href) {
  if (href === undefined || href === null) return null;
  const raw = String(href).trim();
  if (!raw || hasControlChars(raw)) return null;
  if (FORBIDDEN_QR_PREFIXES.test(raw) || raw.startsWith("//")) return null;

  if (raw.startsWith("#")) {
    const fragment = raw.slice(1);
    if (!fragment || fragment.length > 512) return null;
    if (!PATH_FRAGMENT.test(fragment)) return null;
    return raw;
  }

  if (/^mailto:/i.test(raw)) {
    return sanitizeMailtoOrTel(raw, "mailto:");
  }
  if (/^tel:/i.test(raw)) {
    return sanitizeMailtoOrTel(raw, "tel:");
  }

  if (raw.startsWith("/")) {
    return validateSameSitePath(raw) ? raw : null;
  }

  return sanitizeHttpHref(raw);
}

export function sanitizeHttpOrSameSitePath(href) {
  if (href === undefined || href === null) return null;
  const raw = String(href).trim();
  if (!raw || FORBIDDEN_QR_PREFIXES.test(raw) || raw.startsWith("//")) {
    return null;
  }
  if (raw.startsWith("/")) {
    return validateSameSitePath(raw) ? raw : null;
  }
  return sanitizeHttpHref(raw);
}

export function sanitizeHttpHref(href) {
  if (href === undefined || href === null) return null;
  const trimmed = String(href).trim();
  if (!trimmed || FORBIDDEN_QR_PREFIXES.test(trimmed) || trimmed.startsWith("//")) {
    return null;
  }

  let toParse = trimmed;
  if (SCHEME_PREFIX.test(trimmed)) {
    toParse = trimmed;
  } else if (trimmed.startsWith("/")) {
    return null;
  } else {
    toParse = `https://${trimmed}`;
  }

  let parsed;
  try {
    parsed = new URL(toParse);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (!parsed.hostname) return null;
  return parsed.href;
}

/**
 * Resolves qrCode section target to a string safe for QR encoding (http(s) only).
 * @param {string} target
 * @param {() => string} sitePublicUrl
 */
export function resolveQrEncodeTarget(target, sitePublicUrl) {
  const raw = String(target ?? "").trim();
  if (!raw) {
    const site = sitePublicUrl();
    return sanitizeHttpHref(site) || "";
  }
  if (raw.startsWith("/")) {
    if (raw.startsWith("//")) return "";
    if (!validateSameSitePath(raw)) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    if (!origin) return "";
    try {
      const resolved = new URL(raw, origin);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return "";
      return resolved.href;
    } catch {
      return "";
    }
  }
  return sanitizeHttpHref(raw) || "";
}

export function clampQrSize(size) {
  const num = Number(size);
  if (!Number.isFinite(num)) return 160;
  return Math.min(512, Math.max(64, Math.round(num)));
}

export function defaultSitePublicUrl() {
  if (typeof window === "undefined") return "";
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname || "/"}${search || ""}`;
}