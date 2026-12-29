import { useCallback, useEffect } from "react";
import { EDITOR_LEAVE_CONFIRM_MESSAGE } from "./editorUnsavedChangesMessages";

function parseSameOriginPath(href) {
  try {
    return new URL(href, window.location.href);
  } catch {
    return null;
  }
}

function isInterceptableAnchor(anchor) {
  if (!anchor || anchor.tagName !== "A") return false;
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  if (anchor.target === "_blank" || anchor.hasAttribute("download")) return false;

  const parsed = parseSameOriginPath(href);
  if (!parsed) return false;
  if (parsed.origin !== window.location.origin) return false;
  if (parsed.pathname === window.location.pathname && parsed.search === window.location.search) {
    return false;
  }
  if (!parsed.pathname.startsWith("/")) return false;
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
      if (event.button !== 0) return;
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