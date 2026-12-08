import { accountsApi } from "@/shared/api/accountsApi";
import { resolveWorkspaceDisplayName } from "@/shared/utils/accountDisplayName";

export async function listAccountIds() {
  const res = await accountsApi.listMine();
  const accounts = Array.isArray(res.data?.accounts) ? res.data.accounts : [];
  return accounts.map((account) => String(account.id));
}

export function findNewAccountId(beforeIds, afterIds) {
  const before = new Set((beforeIds || []).map(String));
  return (afterIds || []).map(String).filter((id) => !before.has(id));
}

export function hasAccountMembership(accountIds, accountId) {
  if (!accountId) return false;
  return (accountIds || []).map(String).includes(String(accountId));
}

export async function resolveJoinedWorkspaceLabel(accountId, user) {
  if (!accountId) return "";
  const res = await accountsApi.listMine();
  const accounts = Array.isArray(res.data?.accounts) ? res.data.accounts : [];
  const account = accounts.find((entry) => String(entry.id) === String(accountId));
  if (!account) return "";
  return resolveWorkspaceDisplayName(account, user);
}