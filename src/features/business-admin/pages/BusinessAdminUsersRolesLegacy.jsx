import { useCallback, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { accountsApi } from "@/shared/api/accountsApi";
import { logApiError } from "@/shared/api/safeLog";
import { canManageAccountMembers } from "../accountAccess";
import InviteLinkPanel from "@/features/team/InviteLinkPanel";
import { labelForAccountRole } from "../accountRoleLabels";
import { resolveWorkspaceDisplayName } from "@/shared/utils/accountDisplayName";

const ROLES = ["account_admin", "editor", "viewer"];

/** Legacy account-teams UI (unchanged when shared-admin users-roles flag is off). */
export default function BusinessAdminUsersRolesLegacy() {
  const { user } = useContext(AuthContext);
  const { activeAccountId, activeAccount, refreshAccounts } = useContext(AccountContext);
  const [members, setMembers] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("editor");
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [membersLoadError, setMembersLoadError] = useState(null);
  const [lastInvite, setLastInvite] = useState(null);

  const teamsOn = isAccountTeamsEnabled();
  const canManage = teamsOn && canManageAccountMembers(activeAccount, user);

  const reloadMembers = useCallback(async () => {
    if (!teamsOn || !activeAccountId) return;
    setLoadingMembers(true);
    setMembersLoadError(null);
    try {
      const res = await accountsApi.listMembers(activeAccountId);
      setMembers(Array.isArray(res.data?.members) ? res.data.members : []);
    } catch (error) {
      if (error.response?.status === 403) {
        setMembers([]);
        setMembersLoadError(
          "You don't have permission to view team members for this workspace."
        );
        return;
      }
      logApiError(error, "Error loading team members");
      toast.error("Could not load team members");
    } finally {
      setLoadingMembers(false);
    }
  }, [activeAccountId, teamsOn]);

  useEffect(() => {
    reloadMembers();
  }, [reloadMembers]);

  if (!teamsOn) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Account teams must be enabled to manage users and roles.
        </p>
      </section>
    );
  }

  if (!activeAccountId) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">Select a workspace to view members.</p>
      </section>
    );
  }

  const onInvite = async (event) => {
    event.preventDefault();
    if (!canManage) return;
    try {
      const res = await accountsApi.addMember(activeAccountId, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setLastInvite(res.data?.invite || null);
      const workspaceLabel = resolveWorkspaceDisplayName(activeAccount, user);
      toast.success(
        res.data?.invite?.emailSent
          ? `Invitation for ${workspaceLabel} saved and email sent`
          : `Invitation for ${workspaceLabel} saved — copy the link below`
      );
      setInviteEmail("");
      await reloadMembers();
      await refreshAccounts();
    } catch (error) {
      logApiError(error, "Invite member failed");
      toast.error(error.response?.data?.error || "Could not add member");
    }
  };

  const onRoleChange = async (membershipId, role) => {
    if (!canManage) return;
    try {
      await accountsApi.updateMember(activeAccountId, membershipId, { role });
      await reloadMembers();
    } catch (error) {
      toast.error(error.response?.data?.error || "Could not update role");
    }
  };

  const onRemove = async (member) => {
    if (!canManage) return;
    const membershipId = member?.id;
    const wasInvited = member?.status === "invited";
    try {
      await accountsApi.removeMember(activeAccountId, membershipId);
      await reloadMembers();
      toast.success(wasInvited ? "Invitation revoked" : "Member removed");
    } catch (error) {
      toast.error(error.response?.data?.error || "Could not remove member");
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Users &amp; roles</h2>
        <p className="text-sm text-slate-600 dark:text-neutral-400 mt-1">
          {canManage
            ? "Invite teammates and manage roles for this workspace."
            : "Read-only member list. Account admins can change roles and invitations."}
        </p>
      </header>

      {canManage ? (
        <form
          onSubmit={onInvite}
          className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 space-y-4 border border-slate-200 dark:border-neutral-700"
        >
          <h3 className="font-semibold text-slate-800 dark:text-neutral-100">Invite by email</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@example.test"
              className="flex-1 rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {labelForAccountRole(role)}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          <InviteLinkPanel invite={lastInvite} emailSent={lastInvite?.emailSent} />
        </form>
      ) : null}

      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <h3 className="font-semibold text-slate-800 dark:text-neutral-100 mb-4">Members</h3>
        {membersLoadError ? (
          <p className="text-sm text-slate-600 dark:text-neutral-400" role="alert">
            {membersLoadError}
          </p>
        ) : loadingMembers ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-neutral-700">
            {members.map((member) => (
              <li key={member.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 dark:text-neutral-100 truncate">
                    {member.name || member.email || "Member"}
                  </div>
                  <div className="text-xs text-slate-500 capitalize">{member.status}</div>
                </div>
                {canManage ? (
                  <>
                    <select
                      value={member.role}
                      onChange={(e) => onRoleChange(member.id, e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {labelForAccountRole(role)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onRemove(member)}
                      className="rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm text-slate-700 dark:text-neutral-200"
                    >
                      Remove
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-slate-600 dark:text-neutral-300">
                    {labelForAccountRole(member.role)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}