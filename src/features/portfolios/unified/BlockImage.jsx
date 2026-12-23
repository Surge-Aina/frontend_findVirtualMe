import { isSanitizeBlockImagesEnabled } from "./sanitizeBlockImagesFlag";
import { sanitizeImageSrc } from "./blocks/featureUrlUtils";

/**
 * layout="gallery": flag OFF always renders <img src={src}> (main GalleryBlock).
 * layout="conditional": flag OFF uses `{src && <img src={src}>}` (main Hero/Services).
 */
export function BlockImage({ src, alt = "", className, layout = "conditional" }) {
  if (!isSanitizeBlockImagesEnabled()) {
    if (layout === "gallery") {
      return <img src={src} alt={alt} className={className} />;
    }
    return src && <img src={src} alt={alt} className={className} />;
  }

  const safe = sanitizeImageSrc(src);
  if (!safe) return null;
  return <img src={safe} alt={alt} className={className} />;
}