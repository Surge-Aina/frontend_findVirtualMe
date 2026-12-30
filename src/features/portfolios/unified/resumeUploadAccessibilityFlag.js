/** When FEATURE_RESUME_UPLOAD_ACCESSIBILITY_ENABLED is exactly "true", resume upload uses accessible file input and local validation. */
export function isResumeUploadAccessibilityEnabled() {
  return import.meta.env.FEATURE_RESUME_UPLOAD_ACCESSIBILITY_ENABLED === "true";
}