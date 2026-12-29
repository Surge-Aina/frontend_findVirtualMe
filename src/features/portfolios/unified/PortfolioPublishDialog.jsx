import { useCallback, useRef, useState } from "react";
import { useAccessibleDialog } from "./blocks/useAccessibleDialog";

export function PortfolioPublishDialog({
  isOpen,
  title,
  body,
  slugWarning = "",
  confirmLabel,
  onConfirm,
  onClose,
}) {
  const dialogRef = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleClose = useCallback(() => {
    if (pending) return;
    onClose();
  }, [onClose, pending]);

  useAccessibleDialog({
    isOpen,
    onClose: handleClose,
    dialogRef,
  });

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setPending(true);
    setError("");
    try {
      await onConfirm();
    } catch (err) {
      setError(err?.message || "Something went wrong.");
      setPending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 min-h-screen px-4"
      style={{ backdropFilter: "blur(2px)" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-publish-dialog-title"
        className="relative max-w-md w-full bg-white dark:bg-neutral-900 border border-slate-300 dark:border-neutral-600 rounded-2xl shadow-2xl px-6 py-8"
      >
        <h2 id="portfolio-publish-dialog-title" className="text-xl font-semibold text-slate-800 dark:text-neutral-100">
          {title}
        </h2>
        <p className="mt-3 text-sm text-slate-600 dark:text-neutral-300">{body}</p>
        {slugWarning ? (
          <p role="status" className="mt-3 text-sm text-amber-800 dark:text-amber-200">
            {slugWarning}
          </p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-red-500">{error}</p> : null}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={pending}
            className="px-5 py-2 rounded-lg border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-neutral-200 hover:bg-gray-100 dark:hover:bg-neutral-800 transition disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={pending}
            className="px-5 py-2 rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors disabled:opacity-60"
          >
            {pending ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}