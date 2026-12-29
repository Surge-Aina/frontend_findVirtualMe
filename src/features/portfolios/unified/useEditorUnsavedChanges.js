import { useCallback, useEffect } from "react";
import { EDITOR_LEAVE_CONFIRM_MESSAGE } from "./editorUnsavedChangesMessages";

function isInterceptableAnchor(anchor) {
  if (!anchor || anchor.tagName !== "A") return false;
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return false;
  }
  if (anchor.target === "_blank" || anchor.hasAttribute("download")) return false;
  return true;
}

/** Registers beforeunload and capture-phase link guards when enabled and the editor is dirty or saving. */
export function useEditorUnsavedChanges({
  enabled,
  isDirty,
  isSaving,
  confirmMessage = EDITOR_LEAVE_CONFIRM_MESSAGE,
}) {
  const shouldGuard = enabled && (isDirty || isSaving);

  const confirmNavigateAway = useCallback(() => {
    if (!shouldGuard) return true;
    return window.confirm(confirmMessage);
  }, [shouldGuard, confirmMessage]);

  useEffect(() => {
    if (!shouldGuard) return undefined;
    const onBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [shouldGuard]);

  useEffect(() => {
    if (!shouldGuard) return undefined;
    const onClickCapture = (event) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target?.closest?.("a[href]");
      if (!isInterceptableAnchor(anchor)) return;
      if (!window.confirm(confirmMessage)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("click", onClickCapture, true);
    return () => document.removeEventListener("click", onClickCapture, true);
  }, [shouldGuard, confirmMessage]);

  return { confirmNavigateAway, shouldGuard };
}
