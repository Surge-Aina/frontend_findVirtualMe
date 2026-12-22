import axiosAuth from "./axiosAuth";

const adminBase = "/api/admin/orgs";

export const sharedAdminIntegrationsApi = {
  getMyPermissions: (orgId) => axiosAuth.get(`${adminBase}/${orgId}/me/permissions`),

  listIntegrations: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/integrations`, { params }),
  createIntegration: (orgId, body, { idempotencyKey } = {}) =>
    axiosAuth.post(`${adminBase}/${orgId}/integrations`, body, {
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    }),
  getIntegration: (orgId, integrationId) =>
    axiosAuth.get(`${adminBase}/${orgId}/integrations/${integrationId}`),
  testIntegration: (orgId, integrationId) =>
    axiosAuth.post(`${adminBase}/${orgId}/integrations/${integrationId}/test`),
  disconnectIntegration: (orgId, integrationId) =>
    axiosAuth.post(`${adminBase}/${orgId}/integrations/${integrationId}/disconnect`),
  rotateIntegration: (orgId, integrationId, body) =>
    axiosAuth.post(`${adminBase}/${orgId}/integrations/${integrationId}/rotate`, body),
  listIntegrationLinks: (orgId, integrationId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/integrations/${integrationId}/links`, { params }),
  linkApp: (orgId, integrationId, appId, body) =>
    axiosAuth.put(`${adminBase}/${orgId}/integrations/${integrationId}/links/${appId}`, body),
  unlinkApp: (orgId, integrationId, appId) =>
    axiosAuth.delete(`${adminBase}/${orgId}/integrations/${integrationId}/links/${appId}`),

  listPartnerKeys: (orgId, params) => axiosAuth.get(`${adminBase}/${orgId}/partner-keys`, { params }),
  createPartnerKey: (orgId, body) => axiosAuth.post(`${adminBase}/${orgId}/partner-keys`, body),
  revokePartnerKey: (orgId, keyId) => axiosAuth.delete(`${adminBase}/${orgId}/partner-keys/${keyId}`),

  listWebhookEventTypes: (orgId) => axiosAuth.get(`${adminBase}/${orgId}/webhook-event-types`),
  listWebhookEndpoints: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/webhook-endpoints`, { params }),
  createWebhookEndpoint: (orgId, body) =>
    axiosAuth.post(`${adminBase}/${orgId}/webhook-endpoints`, body),
  updateWebhookEndpoint: (orgId, endpointId, body) =>
    axiosAuth.patch(`${adminBase}/${orgId}/webhook-endpoints/${endpointId}`, body),
  deleteWebhookEndpoint: (orgId, endpointId) =>
    axiosAuth.delete(`${adminBase}/${orgId}/webhook-endpoints/${endpointId}`),
  testWebhookEndpoint: (orgId, endpointId) =>
    axiosAuth.post(`${adminBase}/${orgId}/webhook-endpoints/${endpointId}/test`),
  rotateWebhookSecret: (orgId, endpointId, body) =>
    axiosAuth.post(`${adminBase}/${orgId}/webhook-endpoints/${endpointId}/rotate-secret`, body),

  listWebhookDeliveries: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/webhook-deliveries`, { params }),
  getWebhookDelivery: (orgId, deliveryId) =>
    axiosAuth.get(`${adminBase}/${orgId}/webhook-deliveries/${deliveryId}`),
  redeliverWebhook: (orgId, deliveryId) =>
    axiosAuth.post(`${adminBase}/${orgId}/webhook-deliveries/${deliveryId}/redeliver`),

  listInboundEvents: (orgId, params) =>
    axiosAuth.get(`${adminBase}/${orgId}/inbound-events`, { params }),
  getInboundEvent: (orgId, provider, eventId) =>
    axiosAuth.get(`${adminBase}/${orgId}/inbound-events/${encodeURIComponent(provider)}/${encodeURIComponent(eventId)}`),
};