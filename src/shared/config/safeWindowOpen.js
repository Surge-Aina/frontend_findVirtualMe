/** When VITE_SAFE_WINDOW_OPEN_ENABLED is exactly "true", external opens use URL sanitization. */
export function isSafeWindowOpenEnabled(env = import.meta.env) {
  return String(env?.VITE_SAFE_WINDOW_OPEN_ENABLED || "") === "true";
}