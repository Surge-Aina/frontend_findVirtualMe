export function formatDiffValue(value) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function isDiffEmpty(diff) {
  if (!diff?.summary) return true;
  const { added = 0, removed = 0, moved = 0, changed = 0 } = diff.summary;
  return added + removed + moved + changed === 0;
}

export function changeKindLabel(kind) {
  switch (kind) {
    case "added":
      return "Added";
    case "removed":
      return "Removed";
    case "moved":
      return "Moved";
    case "changed":
      return "Changed";
    default:
      return kind || "Change";
  }
}