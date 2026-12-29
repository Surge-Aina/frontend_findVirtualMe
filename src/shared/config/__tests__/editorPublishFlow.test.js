import { isEditorPublishFlowEnabled } from "../editorPublishFlow";

describe("editorPublishFlow flag", () => {
  it("is false unless VITE_EDITOR_PUBLISH_FLOW_ENABLED is exactly true", () => {
    expect(isEditorPublishFlowEnabled({})).toBe(false);
    expect(isEditorPublishFlowEnabled({ VITE_EDITOR_PUBLISH_FLOW_ENABLED: "" })).toBe(false);
    expect(isEditorPublishFlowEnabled({ VITE_EDITOR_PUBLISH_FLOW_ENABLED: "false" })).toBe(false);
    expect(isEditorPublishFlowEnabled({ VITE_EDITOR_PUBLISH_FLOW_ENABLED: "TRUE" })).toBe(false);
    expect(isEditorPublishFlowEnabled({ VITE_EDITOR_PUBLISH_FLOW_ENABLED: "true" })).toBe(true);
  });
});