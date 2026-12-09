export function isSharedAdminOrdersModuleEnabled(env = import.meta.env) {
  return String(env.VITE_SHARED_ADMIN_ORDERS_MODULE_ENABLED || "").toLowerCase() === "true";
}