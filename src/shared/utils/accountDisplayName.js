const GENERIC_WORKSPACE_NAME = "Workspace";

function personLabelFromUser(user) {
  const fromParts = [user?.firstName, user?.lastName]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(" ");
  if (fromParts) return fromParts;
  const displayName = String(user?.displayName || "").trim();
  if (displayName) return displayName;
  const name = String(user?.name || "").trim();
  if (name) return name;
  return "";
}

/** Suggested default for brand-new workspaces (no DB backfill). */
export function defaultWorkspaceLabelFromUser(user) {
  const businessName = String(user?.businessName || "").trim();
  if (businessName) return businessName;
  const person = personLabelFromUser(user);
  if (person) return `${person}'s workspace`;
  return GENERIC_WORKSPACE_NAME;
}

/** Prefer API account name; only fall back to the signed-in owner's businessName on their admin workspace. */
export function resolveWorkspaceDisplayName(account, user) {
  const accountName = String(account?.name || "").trim();
  if (accountName && accountName !== GENERIC_WORKSPACE_NAME) {
    return accountName;
  }
  if (account?.role === "account_admin") {
    return defaultWorkspaceLabelFromUser(user);
  }
  if (accountName) return accountName;
  return GENERIC_WORKSPACE_NAME;
}