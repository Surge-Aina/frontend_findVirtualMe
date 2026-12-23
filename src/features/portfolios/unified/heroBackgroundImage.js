import { blockBackgroundImageSrc } from "./blockImageSrc";
import { sanitizeCssBackgroundImageUrl } from "./cssBackgroundImageUrl";
import { isSanitizeBackgroundImagesEnabled } from "./sanitizeBackgroundImagesFlag";

const BG_POSITION = Object.freeze({
  backgroundSize: "cover",
  backgroundPosition: "center",
});

/**
 * Healthcare hero section background (flag OFF matches main via blockBackgroundImageSrc).
 */
export function heroHealthcareBackgroundStyle(raw) {
  if (isSanitizeBackgroundImagesEnabled()) {
    const css =
      typeof raw === "string"
        ? sanitizeCssBackgroundImageUrl(raw)
        : sanitizeCssBackgroundImageUrl(raw == null || raw === false ? "" : String(raw));
    if (!css) {
      return { active: false, style: undefined };
    }
    return { active: true, style: { backgroundImage: css, ...BG_POSITION } };
  }

  const backgroundImage = blockBackgroundImageSrc(raw);
  if (!backgroundImage) {
    return { active: false, style: undefined };
  }
  return {
    active: true,
    style: {
      backgroundImage: `url(${backgroundImage})`,
      ...BG_POSITION,
    },
  };
}

export function sectionBannerBackgroundImageCss(resolvedBg) {
  if (!isSanitizeBackgroundImagesEnabled()) {
    return resolvedBg ? `url(${resolvedBg})` : null;
  }
  return sanitizeCssBackgroundImageUrl(resolvedBg);
}

export function navBrandBackgroundStyle(rawUrl, colorFallback) {
  if (isSanitizeBackgroundImagesEnabled()) {
    const css = sanitizeCssBackgroundImageUrl(rawUrl);
    if (!css) {
      return { useImage: false, style: { backgroundColor: colorFallback } };
    }
    return {
      useImage: true,
      style: { backgroundImage: css, ...BG_POSITION },
    };
  }
  return {
    useImage: Boolean(rawUrl),
    style: rawUrl
      ? {
          backgroundImage: `url(${rawUrl})`,
          ...BG_POSITION,
        }
      : { backgroundColor: colorFallback },
  };
}