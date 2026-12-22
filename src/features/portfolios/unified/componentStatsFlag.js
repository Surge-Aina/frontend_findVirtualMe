/** Public + editor gate for the Stats Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentStatsEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_STATS_ENABLED || "") === "true";
}