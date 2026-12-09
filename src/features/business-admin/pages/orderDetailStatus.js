const TERMINAL_STATUSES = new Set(["completed", "cancelled"]);

export function canCancelOrders(activeAccount, user) {
  const role = activeAccount?.role;
  if (role === "account_admin") return true;
  if (user?.role === "super_admin") return true;
  return false;
}

export function patchStatusOptions(orderStatus, canCancel) {
  if (TERMINAL_STATUSES.has(orderStatus)) {
    return [orderStatus];
  }
  const options = ["draft", "open"];
  if (canCancel) options.push("cancelled");
  return options;
}

export { TERMINAL_STATUSES };