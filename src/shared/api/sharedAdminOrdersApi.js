import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

function idempotencyHeaders(idempotencyKey) {
  return idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined;
}

export const sharedAdminOrdersApi = {
  list: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/orders`, { params }),
  create: (orgId, body, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders`, body, {
      headers: idempotencyHeaders(idempotencyKey),
    }),
  search: (orgId, body, params) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/search`, body, { params }),
  get: (orgId, orderId) => axiosAuth.get(`${adminBase}/${orgId}/orders/${orderId}`),
  complete: (orgId, orderId, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/${orderId}/complete`, null, {
      headers: idempotencyHeaders(idempotencyKey),
    }),
  cancel: (orgId, orderId, body = {}, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/${orderId}/cancel`, body, {
      headers: idempotencyHeaders(idempotencyKey),
    }),
  listNotes: (orgId, orderId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/orders/${orderId}/notes`, { params }),
  createNote: (orgId, orderId, body) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/${orderId}/notes`, body),
  updateStatus: (orgId, orderId, body) =>
    axiosAuth.patch(`${adminBase}/${orgId}/orders/${orderId}`, body),
  listPayments: (orgId, orderId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/orders/${orderId}/payments`, { params }),
  createPayment: (orgId, orderId, { idempotencyKey, ...body }) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/${orderId}/payments`, body, {
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    }),
  voidPayment: (orgId, orderId, paymentId, { idempotencyKey } = {}) =>
    axiosAuth.post(
      `${adminBase}/${orgId}/orders/${orderId}/payments/${paymentId}/void`,
      null,
      {
        headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
      }
    ),
};