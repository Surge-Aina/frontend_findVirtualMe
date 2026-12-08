const GENERIC_WORKSPACE_NAME = "Workspace";

/** Prefer API account name; only fall back to the signed-in owner's businessName on their admin workspace. */
export function resolveWorkspaceDisplayName(account, user) {
  const accountName = String(account?.name || "").trim();
  if (accountName && accountName !== GENERIC_WORKSPACE_NAME) {
    return accountName;
  }
  if (account?.role === "account_admin") {
    const businessName = String(user?.businessName || "").trim();
    if (businessName) return businessName;
  }
  if (accountName) return accountName;
  return "Workspace";
}