/** When FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED is exactly "true", editor guards leaving with unsaved work. */
export function isEditorUnsavedChangesEnabled(env = import.meta.env) {
  return String(env?.FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED || "") === "true";
}
