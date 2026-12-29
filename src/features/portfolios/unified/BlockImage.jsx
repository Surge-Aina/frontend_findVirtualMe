import { isSanitizeBlockImagesEnabled } from "./sanitizeBlockImagesFlag";
import { isPortfolioPublicPerfA11yEnabled } from "@/shared/config/portfolioPublicPerfA11y";
import { sanitizeImageSrc } from "./blocks/featureUrlUtils";

function blockImagePerfProps(priority) {
  if (!isPortfolioPublicPerfA11yEnabled()) return {};
  if (priority) {
    return { loading: "eager", fetchPriority: "high", decoding: "async" };
  }
  return { loading: "lazy", decoding: "async" };
}

/**
 * layout="gallery": flag OFF always renders <img src={src}> (main GalleryBlock).
 * layout="conditional": flag OFF uses `{src && <img src={src}>}` (main Hero/Services).
 */
export function BlockImage({ src, alt = "", className, layout = "conditional", priority = false }) {
  const perf = blockImagePerfProps(priority);
  if (!isSanitizeBlockImagesEnabled()) {
    if (layout === "gallery") {
      return <img src={src} alt={alt} className={className} {...perf} />;
    }
    return src && <img src={src} alt={alt} className={className} {...perf} />;
  }

  const safe = sanitizeImageSrc(src);
  if (!safe) return null;
  return <img src={safe} alt={alt} className={className} {...perf} />;
}