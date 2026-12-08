/** Business admin shell (mode switch + /admin/business). Off by default at build time. */
export function isBusinessAdminBuildEnabled(env = import.meta.env) {
  return String(env.VITE_BUSINESS_ADMIN_ENABLED || "").toLowerCase() === "true";
}

/** @deprecated Use isBusinessAdminBuildEnabled for the global Vite flag only. */
export function isBusinessAdminEnabled(env = import.meta.env) {
  return isBusinessAdminBuildEnabled(env);
}

/**
 * Whether the signed-in user should see business-admin UI for the active workspace.
 */
export function isBusinessAdminShellVisible({
  env = import.meta.env,
  user = null,
  activeAccount = null,
} = {}) {
  if (isBusinessAdminBuildEnabled(env)) return true;
  if (user?.role === "super_admin") return true;
  return activeAccount?.features?.adminShell === true;
}