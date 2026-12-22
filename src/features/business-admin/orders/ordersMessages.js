import { periodClosedBooksMessage } from "../accounting/accountingMessages";

export function orderErrorMessage(error, fallback = "Something went wrong") {
  const data = error?.response?.data;
  if (data?.code === "period_closed") {
    return periodClosedBooksMessage(data.closedThrough);
  }
  if (data?.code === "balance_not_refunded") {
    return "Refund received payments before cancelling this order.";
  }
  if (data?.code === "illegal_transition") {
    return "That change is not allowed for this order's status.";
  }
  if (data?.code === "unprocessable_entity") {
    return data.detail || data.title || "Check the form and try again.";
  }
  if (data?.code === "idempotency_key_reused") {
    return "This submit conflicts with a previous attempt. Start a new order or retry with the same details.";
  }
  if (error?.response?.status === 403) {
    return "You do not have permission for this action.";
  }
  return data?.detail || data?.error || fallback;
}

export function dollarsToMinor(dollars) {
  const n = Number.parseFloat(dollars);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function minorToDollarsString(cents) {
  if (cents === undefined || cents === null || cents === "") return "";
  const n = Number(cents);
  if (!Number.isFinite(n)) return "";
  return (n / 100).toFixed(2);
}