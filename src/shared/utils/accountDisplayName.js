const GENERIC_WORKSPACE_NAME = "Workspace";

/** Prefer business name over generic account label when the API still says "Workspace". */
export function resolveWorkspaceDisplayName(account, user) {
  const accountName = String(account?.name || "").trim();
  if (accountName && accountName !== GENERIC_WORKSPACE_NAME) {
    return accountName;
  }
  const businessName = String(user?.businessName || "").trim();
  if (businessName) return businessName;
  if (accountName) return accountName;
  return "Workspace";
}