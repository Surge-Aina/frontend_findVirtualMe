import { lazy, Suspense } from "react";

const MonacoEditor = lazy(() => import("@monaco-editor/react"));

export default function MonacoEditorAdapter(props) {
  const height = props.height ?? 320;
  return (
    <Suspense
      fallback={
        <div
          className="flex items-center justify-center text-sm text-gray-500 dark:text-neutral-400 bg-slate-50 dark:bg-neutral-900"
          style={{ height }}
          role="status"
          aria-live="polite"
        >
          Loading editor…
        </div>
      }
    >
      <MonacoEditor {...props} />
    </Suspense>
  );
}