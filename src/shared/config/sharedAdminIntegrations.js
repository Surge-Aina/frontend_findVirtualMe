import { isBusinessAdminBuildEnabled } from "./businessAdmin";

/** Shared-admin Integrations (Connected apps) UI — off unless business admin + module flags are true. */
export function isSharedAdminIntegrationsModuleEnabled(env = import.meta.env) {
  if (!isBusinessAdminBuildEnabled(env)) return false;
  return String(env.VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED || "").toLowerCase() === "true";
}