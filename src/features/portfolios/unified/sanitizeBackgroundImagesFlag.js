/** Gate CSS background-image url(...) sanitization in unified portfolios. */
export function isSanitizeBackgroundImagesEnabled(env = import.meta.env) {
  return String(env.VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED || "") === "true";
}