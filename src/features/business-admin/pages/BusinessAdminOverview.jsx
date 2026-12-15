import { useContext, useEffect, useState } from "react";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import {
  defaultWorkspaceLabelFromUser,
  resolveWorkspaceDisplayName,
} from "@/shared/utils/accountDisplayName";
import { accountsApi } from "@/shared/api/accountsApi";
import { labelForAccountRole } from "../accountRoleLabels";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { businessAdminHref, getBusinessAdminModuleTiles } from "../registry";

export default function BusinessAdminOverview() {
  const { user } = useContext(AuthContext);
  const { activeAccount, loading, refreshAccounts } = useContext(AccountContext);
  const teamsOn = isAccountTeamsEnabled();
  const [workspaceName, setWorkspaceName] = useState("");
  const [savingName, setSavingName] = useState(false);

  const canRename = activeAccount?.role === "account_admin";
  const moduleTiles = getBusinessAdminModuleTiles(import.meta.env, { user });

  useEffect(() => {
    if (!activeAccount) {
      setWorkspaceName("");
      return;
    }
    const stored = String(activeAccount.name || "").trim();
    if (stored && stored !== "Workspace") {
      setWorkspaceName(stored);
      return;
    }
    setWorkspaceName(resolveWorkspaceDisplayName(activeAccount, user));
  }, [activeAccount, user]);

  const handleRenameWorkspace = async (event) => {
    event.preventDefault();
    if (!activeAccount?.id || !canRename) return;
    const trimmed = workspaceName.trim();
    if (!trimmed) {
      toast.error("Enter a workspace name");
      return;
    }
    setSavingName(true);
    try {
      await accountsApi.update(activeAccount.id, { name: trimmed });
      await refreshAccounts();
      toast.success("Workspace name updated");
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not update workspace name");
    } finally {
      setSavingName(false);
    }
  };

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 space-y-4">
      <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Overview</h2>
      {!teamsOn ? (
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Account teams are not enabled in this environment. Enable{" "}
          <code className="text-xs">VITE_ACCOUNT_TEAMS_ENABLED</code> to load workspace details.
        </p>
      ) : loading ? (
        <p className="text-sm text-slate-600 dark:text-neutral-400">Loading account…</p>
      ) : activeAccount ? (
        <dl className="grid gap-3 text-sm">
          <div>
            <dt className="text-slate-500 dark:text-neutral-400">Workspace</dt>
            {canRename ? (
              <form className="mt-1 flex flex-col sm:flex-row gap-2 sm:items-end" onSubmit={handleRenameWorkspace}>
                <label className="flex-1">
                  <span className="sr-only">Workspace name</span>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    placeholder={defaultWorkspaceLabelFromUser(user)}
                    maxLength={80}
                    className="w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-neutral-950 px-3 py-2 text-slate-800 dark:text-neutral-100"
                  />
                </label>
                <button
                  type="submit"
                  disabled={savingName}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingName ? "Saving…" : "Save name"}
                </button>
              </form>
            ) : (
              <dd className="font-medium text-slate-800 dark:text-neutral-100">
                {resolveWorkspaceDisplayName(activeAccount, user)}
              </dd>
            )}
          </div>
          <div>
            <dt className="text-slate-500 dark:text-neutral-400">Your role</dt>
            <dd className="font-medium text-slate-800 dark:text-neutral-100">
              {labelForAccountRole(activeAccount.role)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-neutral-400">Signed in as</dt>
            <dd className="text-slate-800 dark:text-neutral-100">{user?.email || user?.username}</dd>
          </div>
        </dl>
      ) : (
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          No workspace selected. Use the account switcher to choose a workspace.
        </p>
      )}
      {moduleTiles.length > 0 ? (
        <div className="pt-4 border-t border-slate-200 dark:border-neutral-700">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-neutral-300 mb-3">
            Modules
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {moduleTiles.map((tile) => (
              <li key={tile.id}>
                {tile.enabled ? (
                  <Link
                    to={businessAdminHref(tile.segment)}
                    className="block rounded-xl border border-slate-200 dark:border-neutral-600 px-4 py-3 text-sm font-medium text-slate-800 dark:text-neutral-100 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/20"
                  >
                    {tile.label}
                  </Link>
                ) : (
                  <div
                    className="rounded-xl border border-dashed border-slate-200 dark:border-neutral-600 px-4 py-3 text-sm font-medium text-slate-400 dark:text-neutral-500"
                    aria-disabled="true"
                  >
                    {tile.label}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}