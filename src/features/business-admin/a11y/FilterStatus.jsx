import { useEffect, useState } from "react";
import { isBusinessAdminA11yEnabled } from "@/shared/config/businessAdminA11y";

/**
 * Visually hidden polite region announcing filtered result counts (shared-admin#38 pattern).
 */
export function FilterResultAnnouncer({ count, singularLabel = "result", pluralLabel = "results" }) {
  const enabled = isBusinessAdminA11yEnabled();
  const label = count === 1 ? singularLabel : pluralLabel;
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (!enabled) return;
    setAnnouncement(`${count} ${label}`);
  }, [count, enabled, label]);

  if (!enabled) return null;

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  );
}

/**
 * Empty state when search/filters are active but no rows match.
 */
export function FilteredSearchEmptyState({ onResetFilters }) {
  if (!isBusinessAdminA11yEnabled()) return null;

  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-600 dark:text-neutral-400">No matching results</p>
      <button type="button" className="text-sm font-medium text-blue-600 hover:underline" onClick={onResetFilters}>
        Reset filters
      </button>
    </div>
  );
}