/**
 * Accessible route chunk loading fallback (matches app chrome: light gray surface).
 */
export default function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-[40vh] w-full items-center justify-center px-4 py-16"
      role="status"
      aria-label="Loading page"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-gray-600">Loading page…</p>
      </div>
    </div>
  );
}