import { isSharedAdminAccountingModuleEnabled } from "./sharedAdminAccounting";

/** Accounting v2 (period summary + windowed CSV) — both module and v2 flags must be exactly "true". */
export function isSharedAdminAccountingV2Enabled(env = import.meta.env) {
  return (
    isSharedAdminAccountingModuleEnabled(env) &&
    String(env.VITE_SHARED_ADMIN_ACCOUNTING_V2_ENABLED || "") === "true"
  );
}