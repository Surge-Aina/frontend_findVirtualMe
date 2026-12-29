/** When VITE_PUCK_FLUSH_ON_CLOSE_ENABLED is exactly "true", pending Puck edits flush on unmount or section switch. */
export function isPuckFlushOnCloseEnabled(env = import.meta.env) {
  return String(env?.VITE_PUCK_FLUSH_ON_CLOSE_ENABLED || "") === "true";
}