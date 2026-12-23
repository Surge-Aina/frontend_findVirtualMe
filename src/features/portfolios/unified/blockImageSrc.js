import { sanitizeImageSrc } from "./blocks/featureUrlUtils";
import { isSanitizeBlockImagesEnabled } from "./sanitizeBlockImagesFlag";

/**
 * Flag OFF: mirrors main truthiness and raw src on <img>.
 * Flag ON: show is false when sanitizeImageSrc rejects the value.
 */
export function blockImageSlot(raw) {
  if (!isSanitizeBlockImagesEnabled()) {
    return { show: Boolean(raw), src: raw };
  }
  const safe = sanitizeImageSrc(raw);
  return { show: Boolean(safe), src: safe };
}