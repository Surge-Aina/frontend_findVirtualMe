export function isByodAttachUiEnabled(env = import.meta.env) {
  return String(env.VITE_BYOD_ATTACH_UI_ENABLED || "").toLowerCase() === "true";
}