/** When VITE_EDITOR_FIELDS_SECTIONS_A11Y_ENABLED is exactly "true", portfolio editor fields and section structure get accessibility enhancements. */
export function isEditorFieldsSectionsA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_EDITOR_FIELDS_SECTIONS_A11Y_ENABLED || "") === "true";
}