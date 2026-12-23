/** Gate business-admin list accessibility (filter status, reset filters, table scope). */
export function isBusinessAdminA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_BUSINESS_ADMIN_A11Y_ENABLED || "") === "true";
}

/** Props for table column headers when the a11y flag is on. */
export function businessAdminTableHeaderProps(env = import.meta.env) {
  if (!isBusinessAdminA11yEnabled(env)) return {};
  return { scope: "col" };
}