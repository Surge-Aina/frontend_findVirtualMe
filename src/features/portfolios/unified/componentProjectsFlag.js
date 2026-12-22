/** Public + editor gate for the Projects Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentProjectsEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_PROJECTS_ENABLED || "") === "true";
}