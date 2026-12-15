import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

export const sharedAdminOrdersApi = {
  list: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/orders`, { params }),
  search: (orgId, body, params) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/search`, body, { params }),
  get: (orgId, orderId) => axiosAuth.get(`${adminBase}/${orgId}/orders/${orderId}`),
  complete: (orgId, orderId, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/orders/${orderId}/complete`, null, {
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    }),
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