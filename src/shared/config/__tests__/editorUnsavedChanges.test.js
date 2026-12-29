import { isEditorUnsavedChangesEnabled } from "../editorUnsavedChanges";

describe("editorUnsavedChanges config", () => {
  it("is false unless FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED is exactly true", () => {
    expect(isEditorUnsavedChangesEnabled({})).toBe(false);
    expect(isEditorUnsavedChangesEnabled({ FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED: "" })).toBe(false);
    expect(isEditorUnsavedChangesEnabled({ FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED: "false" })).toBe(
      false
    );
    expect(isEditorUnsavedChangesEnabled({ FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED: "TRUE" })).toBe(
      false
    );
    expect(isEditorUnsavedChangesEnabled({ FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED: "true" })).toBe(
      true
    );
  });
});
