/** Public + editor gate for the Process Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentProcessEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_PROCESS_ENABLED || "") === "true";
}