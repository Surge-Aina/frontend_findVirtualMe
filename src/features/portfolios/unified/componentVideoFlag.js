/** Public + editor gate for the VideoEmbed Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentVideoEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_VIDEO_ENABLED || "") === "true";
}