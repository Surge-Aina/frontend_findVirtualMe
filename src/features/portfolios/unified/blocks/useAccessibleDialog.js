import { useLayoutEffect, useRef } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input:not([type="hidden"]), select, [tabindex]:not([tabindex="-1"])';

/**
 * Escape to close, focus first focusable on open, Tab trap, restore focus on close.
 */
export function useAccessibleDialog({ isOpen, onClose, dialogRef, restoreFocusRef, resolveRestoreFocus }) {
  const lastFocusedRef = useRef(null);

  useLayoutEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    if (!restoreFocusRef?.current) {
      lastFocusedRef.current = document.activeElement;
    }
    const root = dialogRef?.current;
    if (!root) {
      return undefined;
    }

    const getFocusable = () => Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR));

    const focusFirst = () => {
      const nodes = getFocusable();
      const target = nodes[0] || root;
      if (typeof target.focus === "function") {
        target.focus();
      }
    };

    focusFirst();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const nodes = getFocusable();
      if (nodes.length === 0) {
        event.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (typeof resolveRestoreFocus === "function") {
        const resolved = resolveRestoreFocus();
        if (resolved && typeof resolved.focus === "function") {
          resolved.focus();
        }
        return;
      }
      const previous = restoreFocusRef?.current ?? lastFocusedRef.current;
      if (previous && typeof previous.focus === "function") {
        previous.focus();
      }
    };
  }, [isOpen, onClose, dialogRef, restoreFocusRef, resolveRestoreFocus]);
}