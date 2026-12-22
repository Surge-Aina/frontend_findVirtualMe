/** Public + editor gate for the Faq Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentFaqEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_FAQ_ENABLED || "").toLowerCase() === "true";
}