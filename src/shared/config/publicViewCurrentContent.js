/** When FEATURE_PUBLIC_VIEW_CURRENT_CONTENT_ENABLED is exactly "true", public view prefers portfolio social links and visible sections. */
export function isPublicViewCurrentContentEnabled() {
  return import.meta.env.FEATURE_PUBLIC_VIEW_CURRENT_CONTENT_ENABLED === "true";
}
