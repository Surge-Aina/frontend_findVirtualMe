export function isByodAttachUiEnabled(env = import.meta.env) {
  return env.VITE_BYOD_ATTACH_UI_ENABLED === "true";
}