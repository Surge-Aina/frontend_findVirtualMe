export function isSharedAdminAccountingModuleEnabled(env = import.meta.env) {
  return String(env.VITE_SHARED_ADMIN_ACCOUNTING_MODULE_ENABLED || "").toLowerCase() === "true";
}