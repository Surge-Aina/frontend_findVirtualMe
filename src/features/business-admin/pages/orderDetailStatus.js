const TERMINAL_STATUSES = new Set(["completed", "cancelled"]);

export function canCancelOrders(activeAccount, user) {
  const role = activeAccount?.role;
  if (role === "account_admin") return true;
  if (user?.role === "super_admin") return true;
  return false;
}

/** Status values allowed in PATCH for the current order status (backend transition rules). */
export function patchStatusOptions(orderStatus, canCancel) {
  if (TERMINAL_STATUSES.has(orderStatus)) {
    return [];
  }
  if (orderStatus === "draft") {
    const options = ["draft", "open"];
    if (canCancel) options.push("cancelled");
    return options;
  }
  if (orderStatus === "open") {
    const options = ["open"];
    if (canCancel) options.push("cancelled");
    return options;
  }
  return [orderStatus];
}

export { TERMINAL_STATUSES };