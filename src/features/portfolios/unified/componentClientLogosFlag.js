/** Public + editor gate for the ClientLogos Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentClientLogosEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED || "") === "true";
}