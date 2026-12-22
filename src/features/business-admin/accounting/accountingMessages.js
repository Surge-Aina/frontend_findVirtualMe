export function periodClosedBooksMessage(closedThrough) {
  if (!closedThrough) {
    return "Books are closed for that date. Choose a date before the closed period or reopen the books.";
  }
  return `Books are closed through ${closedThrough}. Entries on or before that date can't be changed.`;
}

export function accountingErrorMessage(error, fallback = "Something went wrong") {
  const data = error?.response?.data;
  if (data?.code === "period_closed") {
    return periodClosedBooksMessage(data.closedThrough);
  }
  if (data?.code === "period_not_ended") {
    return "Choose an end date before today in your workspace timezone to close the books.";
  }
  return data?.detail || data?.error || fallback;
}

export function periodLockCloseConfirmCopy({ date, timezone }) {
  return `Close books through ${date}? This snapshots ledger days through that date in ${timezone || "the org timezone"}. Later closes extend the lock; reopening requires a reason.`;
}

export function periodLockReopenConfirmCopy({ date }) {
  if (date) {
    return `Reopen books through ${date}? Ledger snapshots after that date will be discarded. You must provide a reason.`;
  }
  return "Reopen all books? Ledger snapshots will be discarded and you must provide a reason.";
}

export const LEDGER_CURRENCY_OPTIONS = ["", "INR", "USD", "EUR", "GBP", "AUD", "CAD"];