export const ORDERS_CREATE = "orders:create";
export const ORDERS_READ = "orders:read";
export const ORDERS_UPDATE = "orders:update";
export const ORDERS_CANCEL = "orders:cancel";

export function canCreateOrders(permissions) {
  return Array.isArray(permissions) && permissions.includes(ORDERS_CREATE);
}

export function canReadOrders(permissions) {
  return Array.isArray(permissions) && permissions.includes(ORDERS_READ);
}

export function canUpdateOrders(permissions) {
  return Array.isArray(permissions) && permissions.includes(ORDERS_UPDATE);
}

export function canCancelOrdersWithPermission(permissions) {
  return Array.isArray(permissions) && permissions.includes(ORDERS_CANCEL);
}

/** Order statuses that BE #236 allows cancelling from. */
export function isOrderCancellable(status) {
  return status === "draft" || status === "open";
}