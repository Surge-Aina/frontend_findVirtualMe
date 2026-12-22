import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import { logApiError } from "@/shared/api/safeLog";
import { labelForAccountRole } from "../accountRoleLabels";
import CopyableInviteUrl from "../usersRoles/CopyableInviteUrl";
import {
  formatAuditAction,
  formatRoleChange,
  inviteContactLine,
  inviteDeliveryHint,
  memberContactLine,
  memberDisplayName,
  usersRolesErrorMessage,
  validateInviteContact,
} from "../usersRoles/usersRolesMessages";

const ASSIGNABLE_ROLES = ["account_admin", "editor", "viewer"];
const TABS = { members: "members", invites: "invites", audit: "audit" };

function hasPermission(permissions, key) {
  return Array.isArray(permissions) && permissions.includes(key);
}

export default function BusinessAdminUsersRolesShared() {
  const { activeAccountId } = useContext(AccountContext);
  const teamsOn = isAccountTeamsEnabled();

  const [permissions, setPermissions] = useState([]);
  const [tab, setTab] = useState(TABS.members);

  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [audit, setAudit] = useState([]);

  const [loadingMembers, setLoadingMembers] = useState(false);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [loadingAudit, setLoadingAudit] = useState(false);

  const [inviteChannel, setInviteChannel] = useState("email");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviteRole, setInviteRole] = useState("editor");
  const [freshInviteUrl, setFreshInviteUrl] = useState(null);
  const [regeneratedUrls, setRegeneratedUrls] = useState({});

  const canMembersRead = hasPermission(permissions, "members:read");
  const canUpdateRole = hasPermission(permissions, "members:update_role");
  const canRemove = hasPermission(permissions, "members:remove");
  const canInvite = hasPermission(permissions, "members:invite");
  const canInvitesRead = hasPermission(permissions, "invites:read");
  const canRevokeInvite = hasPermission(permissions, "invites:revoke");
  const canAudit = hasPermission(permissions, "members:audit");

  const visibleTabs = useMemo(() => {
    const list = [];
    if (canMembersRead) list.push(TABS.members);
    if (canInvitesRead) list.push(TABS.invites);
    if (canAudit) list.push(TABS.audit);
    return list;
  }, [canAudit, canInvitesRead, canMembersRead]);

  useEffect(() => {
    if (!visibleTabs.includes(tab) && visibleTabs.length) {
      setTab(visibleTabs[0]);
    }
  }, [tab, visibleTabs]);

  const loadPermissions = useCallback(async () => {
    if (!teamsOn || !activeAccountId) return;
    try {
      const res = await sharedAdminUsersRolesApi.getMyPermissions(activeAccountId);
      setPermissions(Array.isArray(res.data?.permissions) ? res.data.permissions : []);
    } catch (error) {
      if (error.response?.status === 503) {
        setPermissions([]);
        return;
      }
      logApiError(error, "users_roles_permissions");
      toast.error(usersRolesErrorMessage(error, "Could not load permissions"));
    }
  }, [activeAccountId, teamsOn]);

  const reloadMembers = useCallback(async () => {
    if (!activeAccountId || !canMembersRead) return;
    setLoadingMembers(true);
    try {
      const res = await sharedAdminUsersRolesApi.listMembers(activeAccountId, { limit: 100 });
      setMembers(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      logApiError(error, "users_roles_members");
      toast.error(usersRolesErrorMessage(error, "Could not load members"));
    } finally {
      setLoadingMembers(false);
    }
  }, [activeAccountId, canMembersRead]);

  const reloadInvites = useCallback(async () => {
    if (!activeAccountId || !canInvitesRead) return;
    setLoadingInvites(true);
    try {
      const res = await sharedAdminUsersRolesApi.listInvites(activeAccountId, { limit: 100 });
      setInvites(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      logApiError(error, "users_roles_invites");
      toast.error(usersRolesErrorMessage(error, "Could not load invites"));
    } finally {
      setLoadingInvites(false);
    }
  }, [activeAccountId, canInvitesRead]);

  const reloadAudit = useCallback(async () => {
    if (!activeAccountId || !canAudit) return;
    setLoadingAudit(true);
    try {
      const res = await sharedAdminUsersRolesApi.listMemberAudit(activeAccountId, { limit: 50 });
      setAudit(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      logApiError(error, "users_roles_audit");
      toast.error(usersRolesErrorMessage(error, "Could not load history"));
    } finally {
      setLoadingAudit(false);
    }
  }, [activeAccountId, canAudit]);

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  useEffect(() => {
    if (canMembersRead) reloadMembers();
  }, [canMembersRead, reloadMembers]);

  useEffect(() => {
    if (canInvitesRead && tab === TABS.invites) reloadInvites();
  }, [canInvitesRead, reloadInvites, tab]);

  useEffect(() => {
    if (canAudit && tab === TABS.audit) reloadAudit();
  }, [canAudit, reloadAudit, tab]);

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

  const onCreateInvite = async (event) => {
    event.preventDefault();
    if (!canInvite) return;
    const validation = validateInviteContact({
      channel: inviteChannel,
      email: inviteEmail,
      phone: invitePhone,
    });
    if (validation) {
      toast.error(validation);
      return;
    }
    const body = { role: inviteRole };
    if (inviteChannel === "email") body.email = inviteEmail.trim().toLowerCase();
    else if (inviteChannel === "phone") body.phone = invitePhone.trim();
    try {
      const res = await sharedAdminUsersRolesApi.createInvite(activeAccountId, body);
      const invite = res.data;
      setFreshInviteUrl(invite?.acceptUrl || null);
      toast.success("Invite created — copy the link below");
      setInviteEmail("");
      setInvitePhone("");
      await reloadInvites();
    } catch (error) {
      logApiError(error, "users_roles_create_invite");
      toast.error(usersRolesErrorMessage(error, "Could not create invite"));
    }
  };

  const onMemberRoleChange = async (memberId, role) => {
    if (!canUpdateRole) return;
    try {
      await sharedAdminUsersRolesApi.updateMember(activeAccountId, memberId, { role });
      await reloadMembers();
      if (canAudit) await reloadAudit();
    } catch (error) {
      toast.error(usersRolesErrorMessage(error, "Could not update role"));
    }
  };

  const onRemoveMember = async (memberId) => {
    if (!canRemove) return;
    try {
      await sharedAdminUsersRolesApi.removeMember(activeAccountId, memberId);
      toast.success("Member removed");
      await reloadMembers();
      if (canAudit) await reloadAudit();
    } catch (error) {
      toast.error(usersRolesErrorMessage(error, "Could not remove member"));
    }
  };

  const onInviteRoleChange = async (inviteId, role) => {
    if (!canInvite) return;
    try {
      await sharedAdminUsersRolesApi.updateInvite(activeAccountId, inviteId, { role });
      await reloadInvites();
    } catch (error) {
      toast.error(usersRolesErrorMessage(error, "Could not update invite"));
    }
  };

  const onRegenerateInvite = async (inviteId) => {
    if (!canInvite) return;
    try {
      const res = await sharedAdminUsersRolesApi.regenerateInvite(activeAccountId, inviteId);
      const url = res.data?.acceptUrl;
      if (url) {
        setRegeneratedUrls((prev) => ({ ...prev, [inviteId]: url }));
      }
      toast.success("New invite link ready — copy it below");
      await reloadInvites();
    } catch (error) {
      toast.error(usersRolesErrorMessage(error, "Could not regenerate link"));
    }
  };

  const onRevokeInvite = async (inviteId) => {
    if (!canRevokeInvite) return;
    try {
      await sharedAdminUsersRolesApi.revokeInvite(activeAccountId, inviteId);
      toast.success("Invite revoked");
      await reloadInvites();
      if (canAudit) await reloadAudit();
    } catch (error) {
      toast.error(usersRolesErrorMessage(error, "Could not revoke invite"));
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Users &amp; roles</h2>
        <p className="text-sm text-slate-600 dark:text-neutral-400 mt-1">
          Active members, pending invites, and admin history for this workspace.
        </p>
      </header>

      {visibleTabs.length > 1 ? (
        <nav className="flex flex-wrap gap-2" aria-label="Users and roles sections">
          {canMembersRead ? (
            <TabButton active={tab === TABS.members} onClick={() => setTab(TABS.members)}>
              Members
            </TabButton>
          ) : null}
          {canInvitesRead ? (
            <TabButton active={tab === TABS.invites} onClick={() => setTab(TABS.invites)}>
              Invites
            </TabButton>
          ) : null}
          {canAudit ? (
            <TabButton active={tab === TABS.audit} onClick={() => setTab(TABS.audit)}>
              History
            </TabButton>
          ) : null}
        </nav>
      ) : null}

      {tab === TABS.members && canMembersRead ? (
        <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
          <h3 className="font-semibold text-slate-800 dark:text-neutral-100 mb-4">Active members</h3>
          {loadingMembers ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : members.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-neutral-400">No active members yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-neutral-700">
              {members.map((member) => (
                <li key={member.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-slate-800 dark:text-neutral-100 truncate">
                      {memberDisplayName(member)}
                      {member.isOwner ? (
                        <span className="ml-2 text-xs font-normal text-slate-500">Owner</span>
                      ) : null}
                    </div>
                    {memberContactLine(member) ? (
                      <div className="text-xs text-slate-500 truncate">{memberContactLine(member)}</div>
                    ) : null}
                  </div>
                  {canUpdateRole ? (
                    <select
                      value={member.role}
                      onChange={(e) => onMemberRoleChange(member.id, e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
                      aria-label={`Role for ${memberDisplayName(member)}`}
                    >
                      {ASSIGNABLE_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {labelForAccountRole(role)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-sm text-slate-600 dark:text-neutral-300">
                      {labelForAccountRole(member.role)}
                    </span>
                  )}
                  {canRemove ? (
                    <button
                      type="button"
                      onClick={() => onRemoveMember(member.id)}
                      className="rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm"
                    >
                      Remove
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {tab === TABS.invites && canInvitesRead ? (
        <div className="space-y-6">
          {canInvite ? (
            <form
              onSubmit={onCreateInvite}
              className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 space-y-4 border border-slate-200 dark:border-neutral-700"
            >
              <h3 className="font-semibold text-slate-800 dark:text-neutral-100">Create invite</h3>
              <div className="flex flex-wrap gap-3 text-sm">
                {["email", "phone", "link"].map((channel) => (
                  <label key={channel} className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="inviteChannel"
                      checked={inviteChannel === channel}
                      onChange={() => setInviteChannel(channel)}
                    />
                    {channel === "email" ? "Email" : channel === "phone" ? "Phone (E.164)" : "Link only"}
                  </label>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                {inviteChannel === "email" ? (
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@example.test"
                    className="flex-1 rounded-lg border border-slate-200 dark:border-neutral-600 px-3 py-2 text-sm"
                  />
                ) : null}
                {inviteChannel === "phone" ? (
                  <input
                    type="tel"
                    value={invitePhone}
                    onChange={(e) => setInvitePhone(e.target.value)}
                    placeholder="+15551234567"
                    className="flex-1 rounded-lg border border-slate-200 dark:border-neutral-600 px-3 py-2 text-sm"
                  />
                ) : null}
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="rounded-lg border border-slate-200 dark:border-neutral-600 px-3 py-2 text-sm"
                >
                  {ASSIGNABLE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {labelForAccountRole(role)}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700"
                >
                  Create invite
                </button>
              </div>
              <CopyableInviteUrl acceptUrl={freshInviteUrl} headline="New invite link" />
            </form>
          ) : null}

          <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
            <h3 className="font-semibold text-slate-800 dark:text-neutral-100 mb-4">Pending invites</h3>
            {loadingInvites ? (
              <p className="text-sm text-slate-500">Loading…</p>
            ) : invites.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-neutral-400">No pending invites.</p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-neutral-700">
                {invites.map((invite) => (
                  <li key={invite.id} className="py-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <div className="font-medium text-slate-800 dark:text-neutral-100">
                          {inviteContactLine(invite)}
                        </div>
                        <p className="text-xs text-slate-500">{inviteDeliveryHint(invite)}</p>
                      </div>
                      {canInvite ? (
                        <select
                          value={invite.role}
                          onChange={(e) => onInviteRoleChange(invite.id, e.target.value)}
                          className="rounded-lg border border-slate-200 dark:border-neutral-600 px-3 py-2 text-sm"
                        >
                          {ASSIGNABLE_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {labelForAccountRole(role)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-sm">{labelForAccountRole(invite.role)}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {canInvite ? (
                        <button
                          type="button"
                          onClick={() => onRegenerateInvite(invite.id)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        >
                          Regenerate link
                        </button>
                      ) : null}
                      {canRevokeInvite ? (
                        <button
                          type="button"
                          onClick={() => onRevokeInvite(invite.id)}
                          className="rounded-lg border border-red-300 text-red-700 px-3 py-1.5 text-sm"
                        >
                          Revoke
                        </button>
                      ) : null}
                    </div>
                    {regeneratedUrls[invite.id] ? (
                      <CopyableInviteUrl
                        acceptUrl={regeneratedUrls[invite.id]}
                        headline="Regenerated invite link"
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}

      {tab === TABS.audit && canAudit ? (
        <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
          <h3 className="font-semibold text-slate-800 dark:text-neutral-100 mb-1">History</h3>
          <p className="text-sm text-slate-600 dark:text-neutral-400 mb-4">
            Recent membership and invite activity (newest first).
          </p>
          {loadingAudit ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : audit.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-neutral-400">No history yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-neutral-700 text-sm">
              {audit.map((row) => (
                <li key={row.id} className="py-3">
                  <div className="font-medium text-slate-800 dark:text-neutral-100">
                    {formatAuditAction(row.action)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {new Date(row.occurredAt).toLocaleString()}
                    {row.fromRole || row.toRole
                      ? ` · ${formatRoleChange(row.fromRole, row.toRole)}`
                      : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-medium border ${
        active
          ? "bg-slate-900 text-white border-slate-900 dark:bg-neutral-100 dark:text-neutral-900"
          : "bg-transparent text-slate-700 border-slate-300 dark:border-neutral-600 dark:text-neutral-200"
      }`}
    >
      {children}
    </button>
  );
}