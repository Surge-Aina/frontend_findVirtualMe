import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

export const sharedAdminCustomersApi = {
  list: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/customers`, { params }),
  search: (orgId, body, params) =>
    axiosAuth.post(`${adminBase}/${orgId}/customers/search`, body, { params }),
  get: (orgId, customerId) => axiosAuth.get(`${adminBase}/${orgId}/customers/${customerId}`),
  create: (orgId, body) => axiosAuth.post(`${adminBase}/${orgId}/customers`, body),
  update: (orgId, customerId, body) =>
    axiosAuth.patch(`${adminBase}/${orgId}/customers/${customerId}`, body),
  remove: (orgId, customerId) => axiosAuth.delete(`${adminBase}/${orgId}/customers/${customerId}`),
};