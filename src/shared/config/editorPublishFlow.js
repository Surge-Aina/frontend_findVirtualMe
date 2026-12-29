/** When VITE_EDITOR_PUBLISH_FLOW_ENABLED is exactly "true", editor gets slug field and publish dialog flow. */
export function isEditorPublishFlowEnabled(env = import.meta.env) {
  return String(env?.VITE_EDITOR_PUBLISH_FLOW_ENABLED || "") === "true";
}