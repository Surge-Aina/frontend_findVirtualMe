import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

function pickPeriodSummaryParams(params = {}) {
  const out = {};
  if (params.from != null && params.from !== "") out.from = params.from;
  if (params.to != null && params.to !== "") out.to = params.to;
  if (params.compare) out.compare = params.compare;
  if (params.currency) out.currency = params.currency;
  return out;
}

function pickExportCsvV2Params(params = {}) {
  const out = {};
  if (params.from != null && params.from !== "") out.from = params.from;
  if (params.to != null && params.to !== "") out.to = params.to;
  if (params.currency) out.currency = params.currency;
  if (params.type) out.type = params.type;
  return out;
}

function filenameFromContentDisposition(disposition) {
  const header = String(disposition || "");
  const quoted = /filename="([^"]+)"/i.exec(header);
  if (quoted?.[1]) return quoted[1];
  const unquoted = /filename=([^;\s]+)/i.exec(header);
  return unquoted?.[1] || "ledger-export.csv";
}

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
  getPeriodSummary: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/accounting/period-summary`, {
      params: pickPeriodSummaryParams(params),
    }),
  exportAccountingCsvV2: async (orgId, params) => {
    const res = await axiosAuth.get(`${adminBase}/${orgId}/accounting/export.csv`, {
      params: pickExportCsvV2Params(params),
      responseType: "blob",
    });
    const truncated = String(res.headers["x-export-truncated"] || "").toLowerCase() === "true";
    const filename = filenameFromContentDisposition(res.headers["content-disposition"]);
    return { blob: res.data, truncated, filename };
  },
};