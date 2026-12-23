/** Gate image src sanitization in unified portfolio blocks. */
export function isSanitizeBlockImagesEnabled(env = import.meta.env) {
  return String(env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED || "") === "true";
}