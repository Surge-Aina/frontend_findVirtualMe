import { isBusinessAdminBuildEnabled } from "./businessAdmin";

/** Shared-admin Users & Roles module (off by default). Requires business-admin build flag. */
export function isSharedAdminUsersRolesModuleEnabled(env = import.meta.env) {
  if (!isBusinessAdminBuildEnabled(env)) return false;
  return String(env.VITE_SHARED_ADMIN_USERS_ROLES_MODULE_ENABLED || "").toLowerCase() === "true";
}