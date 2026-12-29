export const EDITOR_LEAVE_CONFIRM_MESSAGE =
  "Leave the editor? Unsaved changes may be lost.";

export const VERSION_REVERT_UNSAVED_WARNING =
  " Any unsaved editor changes will be discarded.";

export function withVersionRevertUnsavedWarning(message, warnUnsaved) {
  if (!warnUnsaved) return message;
  return `${message}${VERSION_REVERT_UNSAVED_WARNING}`;
}
