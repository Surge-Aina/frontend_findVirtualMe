/** When FEATURE_EDITOR_DRAFT_LOAD_RECOVERY_ENABLED is exactly "true", failed draft loads show a recovery screen. */
export function isEditorDraftLoadRecoveryEnabled() {
  return import.meta.env.FEATURE_EDITOR_DRAFT_LOAD_RECOVERY_ENABLED === "true";
}