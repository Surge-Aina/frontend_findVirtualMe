/** Business admin shell (mode switch + /admin/business). Off by default. */
export function isBusinessAdminEnabled(env = import.meta.env) {
  return String(env.VITE_BUSINESS_ADMIN_ENABLED || "").toLowerCase() === "true";
}