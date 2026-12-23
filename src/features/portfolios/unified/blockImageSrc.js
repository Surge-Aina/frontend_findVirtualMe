import { sanitizeImageSrc } from "./blocks/featureUrlUtils";
import { isSanitizeBlockImagesEnabled } from "./sanitizeBlockImagesFlag";

/** Flag ON: sanitized src for wrappers; flag OFF: raw value for main-style `value &&` guards. */
export function blockImageSlot(raw) {
  if (!isSanitizeBlockImagesEnabled()) {
    return { show: raw, src: raw };
  }
  const safe = sanitizeImageSrc(raw);
  return { show: safe || null, src: safe };
}

export function blockBackgroundImageSrc(raw) {
  if (!isSanitizeBlockImagesEnabled()) {
    return raw;
  }
  const safe = sanitizeImageSrc(raw);
  return safe || null;
}