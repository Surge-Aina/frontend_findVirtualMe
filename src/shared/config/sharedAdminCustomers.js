export function isSharedAdminCustomersModuleEnabled(env = import.meta.env) {
  return String(env.VITE_SHARED_ADMIN_CUSTOMERS_MODULE_ENABLED || "").toLowerCase() === "true";
}