import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

export const sharedAdminAccountingApi = {
  getSettings: (orgId) => axiosAuth.get(`${adminBase}/${orgId}/accounting/settings`),
  updateSettings: (orgId, body) => axiosAuth.put(`${adminBase}/${orgId}/accounting/settings`, body),
  getPeriodLock: (orgId) => axiosAuth.get(`${adminBase}/${orgId}/accounting/period-lock`),
  setPeriodLock: (orgId, body, { idempotencyKey } = {}) =>
    axiosAuth.put(`${adminBase}/${orgId}/accounting/period-lock`, body, {
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    }),
  listPeriodHistory: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/accounting/period-lock/history`, { params }),
  listLedger: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/accounting/ledger`, { params }),
  exportLedgerCsv: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/accounting/ledger.csv`, {
      params,
      responseType: "text",
    }),
  listDocuments: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/accounting/documents`, { params }),
  issueDocument: (orgId, body, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/accounting/documents`, body, {
      headers: { "Idempotency-Key": idempotencyKey },
    }),
};