/** When VITE_LEGACY_FORMS_VERSION_HISTORY_A11Y_ENABLED is exactly "true", legacy forms and version history get a11y enhancements. */
export function isLegacyFormsVersionHistoryA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_LEGACY_FORMS_VERSION_HISTORY_A11Y_ENABLED || "") === "true";
}