import { isSafeWindowOpenEnabled } from "@/shared/config/safeWindowOpen";
import { sanitizeHttpOrSameSitePath } from "@/features/portfolios/unified/blocks/featureUrlUtils";

const BLANK_TARGET_FEATURES = "noopener,noreferrer";

/**
 * Opens a sanitized http(s) or same-site path in a new tab when the safe-open flag is on.
 * @returns {boolean} whether window.open was invoked
 */
export function openSanitizedInNewTab(url) {
  const safe = sanitizeHttpOrSameSitePath(url);
  if (!safe) return false;
  window.open(safe, "_blank", BLANK_TARGET_FEATURES);
  return true;
}

/**
 * QR code destination — legacy opens without noopener when flag is off.
 */
export function openQrLink(url) {
  if (!url) return false;
  if (!isSafeWindowOpenEnabled()) {
    window.open(url, "_blank");
    return true;
  }
  return openSanitizedInNewTab(url);
}

/**
 * Resume download/view — legacy and safe paths use noopener,noreferrer.
 */
export function openResumeLink(url) {
  if (!url) return false;
  if (!isSafeWindowOpenEnabled()) {
    window.open(url, "_blank", BLANK_TARGET_FEATURES);
    return true;
  }
  return openSanitizedInNewTab(url);
}

export { BLANK_TARGET_FEATURES };