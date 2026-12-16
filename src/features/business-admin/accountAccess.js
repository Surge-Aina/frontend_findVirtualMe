/** editor and account_admin have accounting:read; viewers do not. */
export function canReadAccounting(activeAccount, user) {
  if (!activeAccount) return false;
  if (user?.role === "super_admin") return true;
  const role = activeAccount.role;
  return role === "account_admin" || role === "editor";
}

/** account_admin can invite, change roles, and remove members. */
export function canManageAccountMembers(activeAccount, user) {
  if (!activeAccount) return false;
  if (user?.role === "super_admin") return true;
  return activeAccount.role === "account_admin";
}