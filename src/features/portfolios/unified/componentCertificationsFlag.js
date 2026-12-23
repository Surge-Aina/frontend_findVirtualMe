/** Public + editor gate for the Certifications Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentCertificationsEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_CERTIFICATIONS_ENABLED || "") === "true";
}