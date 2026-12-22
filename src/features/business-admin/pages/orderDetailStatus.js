const TERMINAL_STATUSES = new Set(["completed", "cancelled"]);

export function canCancelOrders(activeAccount, user) {
  const role = activeAccount?.role;
  if (role === "account_admin") return true;
  if (user?.role === "super_admin") return true;
  return false;
}

export function canRecordOrderPayments(activeAccount, user) {
  const role = activeAccount?.role;
  if (role === "account_admin" || role === "editor") return true;
  if (user?.role === "super_admin") return true;
  return false;
}

/** Void requires orders:delete (account administrators only). */
export function canVoidOrderPayments(activeAccount) {
  return activeAccount?.role === "account_admin";
}

/** Status values allowed in PATCH for the current order status (backend transition rules). */
/** Status transitions via PATCH (cancel uses POST /cancel). */
export function patchStatusOptions(orderStatus) {
  if (TERMINAL_STATUSES.has(orderStatus)) {
    return [];
  }
  if (orderStatus === "draft") {
    return ["draft", "open"];
  }
  if (orderStatus === "open") {
    return ["open"];
  }
  return [orderStatus];
}

export { TERMINAL_STATUSES };