export function hasPermission(permissions, key) {
  return Array.isArray(permissions) && permissions.includes(key);
}

export function canReadConnectedApps(permissions) {
  return hasPermission(permissions, "integrations:read");
}

export function canWriteConnectedApps(permissions) {
  return hasPermission(permissions, "integrations:write");
}

export function canDeleteConnectedApps(permissions) {
  return hasPermission(permissions, "integrations:delete");
}

export function canReadPartnerKeys(permissions) {
  return hasPermission(permissions, "partner-keys:read");
}

export function canWritePartnerKeys(permissions) {
  return hasPermission(permissions, "partner-keys:write");
}

export function canDeletePartnerKeys(permissions) {
  return hasPermission(permissions, "partner-keys:delete");
}

export function canReadWebhooks(permissions) {
  return hasPermission(permissions, "webhooks:read");
}

export function canWriteWebhooks(permissions) {
  return hasPermission(permissions, "webhooks:write");
}

export function canDeleteWebhooks(permissions) {
  return hasPermission(permissions, "webhooks:delete");
}

export function canReadInboundEvents(permissions) {
  return hasPermission(permissions, "events:read");
}