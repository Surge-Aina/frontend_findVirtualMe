/** Normalize contact field for compare/display (hide empty/placeholder). */
export function isMeaningfulContactValue(value) {
  const v = String(value || "").trim();
  if (!v) return false;
  if (v === "+1 (555) 000-0000") return false;
  if (v.toLowerCase() === "you@email.com") return false;
  return true;
}

export function shouldShowSummaryContactChip(field, value, summaryData = {}) {
  if (!isMeaningfulContactValue(value)) return false;
  const summaryVal = summaryData?.[field];
  if (field === "email" && summaryVal && String(summaryVal).trim() === String(value).trim()) {
    return false;
  }
  return true;
}