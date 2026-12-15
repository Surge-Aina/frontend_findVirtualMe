import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

function idempotencyKeyHeader(idempotencyKey) {
  const key =
    idempotencyKey ||
    (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`);
  return { "Idempotency-Key": key };
}

export const sharedAdminCustomersApi = {
  list: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/customers`, { params }),
  search: (orgId, body, params) =>
    axiosAuth.post(`${adminBase}/${orgId}/customers/search`, body, { params }),
  get: (orgId, customerId) => axiosAuth.get(`${adminBase}/${orgId}/customers/${customerId}`),
  create: (orgId, body, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/customers`, body, {
      headers: idempotencyKeyHeader(idempotencyKey),
    }),
  update: (orgId, customerId, body, { ifMatch } = {}) =>
    axiosAuth.patch(`${adminBase}/${orgId}/customers/${customerId}`, body, {
      headers: ifMatch != null ? { "If-Match": String(ifMatch) } : undefined,
    }),
  archive: (orgId, customerId) =>
    axiosAuth.post(`${adminBase}/${orgId}/customers/${customerId}/archive`),
  unarchive: (orgId, customerId) =>
    axiosAuth.post(`${adminBase}/${orgId}/customers/${customerId}/unarchive`),
  remove: (orgId, customerId) => axiosAuth.delete(`${adminBase}/${orgId}/customers/${customerId}`),
};