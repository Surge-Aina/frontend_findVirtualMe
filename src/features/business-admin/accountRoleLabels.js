const ROLE_LABELS = {
  account_admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
  super_admin: "Super admin",
};

export function labelForAccountRole(role) {
  if (!role) return "—";
  return ROLE_LABELS[role] || String(role).replace(/_/g, " ");
}