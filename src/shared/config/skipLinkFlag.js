/** When VITE_SKIP_LINK_ENABLED is exactly "true", Layout renders a skip-to-content link. */
export function isSkipLinkEnabled(env = import.meta.env) {
  return String(env?.VITE_SKIP_LINK_ENABLED || "") === "true";
}