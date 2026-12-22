import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

function idempotencyKeyHeader(idempotencyKey) {
  const key =
    idempotencyKey ||
    (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`);
  return { "Idempotency-Key": key };
}

export const sharedAdminUsersRolesApi = {
  getMyPermissions: (orgId) => axiosAuth.get(`${adminBase}/${orgId}/me/permissions`),
  listMembers: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/members`, { params }),
  updateMember: (orgId, memberId, body) =>
    axiosAuth.patch(`${adminBase}/${orgId}/members/${memberId}`, body),
  removeMember: (orgId, memberId) => axiosAuth.delete(`${adminBase}/${orgId}/members/${memberId}`),
  listInvites: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/invites`, { params }),
  createInvite: (orgId, body, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/invites`, body, {
      headers: idempotencyKeyHeader(idempotencyKey),
    }),
  updateInvite: (orgId, inviteId, body) =>
    axiosAuth.patch(`${adminBase}/${orgId}/invites/${inviteId}`, body),
  regenerateInvite: (orgId, inviteId) =>
    axiosAuth.post(`${adminBase}/${orgId}/invites/${inviteId}/regenerate`),
  revokeInvite: (orgId, inviteId) => axiosAuth.delete(`${adminBase}/${orgId}/invites/${inviteId}`),
  listMemberAudit: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/members/audit`, { params }),
};