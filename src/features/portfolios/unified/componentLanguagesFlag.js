/** Public + editor gate for the Languages Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentLanguagesEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_LANGUAGES_ENABLED || "") === "true";
}