/** account_admin can invite, change roles, and remove members. */
export function canManageAccountMembers(activeAccount, user) {
  if (!activeAccount) return false;
  if (user?.role === "super_admin") return true;
  return activeAccount.role === "account_admin";
}