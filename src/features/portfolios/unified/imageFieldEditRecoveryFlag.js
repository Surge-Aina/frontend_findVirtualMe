/** When FEATURE_IMAGE_FIELD_EDIT_RECOVERY_ENABLED is exactly "true", broken previews and failed uploads offer recovery actions. */
export function isImageFieldEditRecoveryEnabled(env = import.meta.env) {
  return String(env?.FEATURE_IMAGE_FIELD_EDIT_RECOVERY_ENABLED || "") === "true";
}