/** Public + editor gate for the Team Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentTeamEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_TEAM_ENABLED || "") === "true";
}