import {
  canDeleteConnectedApps,
  canDeletePartnerKeys,
  canDeleteWebhooks,
  canWriteConnectedApps,
  canWritePartnerKeys,
  canWriteWebhooks,
} from "../integrationsPermissions";

const ADMIN = [
  "integrations:read",
  "integrations:write",
  "integrations:delete",
  "partner-keys:read",
  "partner-keys:write",
  "partner-keys:delete",
  "webhooks:read",
  "webhooks:write",
  "webhooks:delete",
  "events:read",
];

const EDITOR = [
  "integrations:read",
  "integrations:write",
  "partner-keys:read",
  "partner-keys:write",
  "webhooks:read",
  "webhooks:write",
  "events:read",
];

const VIEWER = ["integrations:read", "partner-keys:read", "webhooks:read", "events:read"];

describe("integrationsPermissions", () => {
  it("allows admin delete actions", () => {
    expect(canWriteConnectedApps(ADMIN)).toBe(true);
    expect(canDeleteConnectedApps(ADMIN)).toBe(true);
    expect(canDeletePartnerKeys(ADMIN)).toBe(true);
    expect(canDeleteWebhooks(ADMIN)).toBe(true);
  });

  it("editor can write but not delete", () => {
    expect(canWriteConnectedApps(EDITOR)).toBe(true);
    expect(canDeleteConnectedApps(EDITOR)).toBe(false);
    expect(canWritePartnerKeys(EDITOR)).toBe(true);
    expect(canDeletePartnerKeys(EDITOR)).toBe(false);
    expect(canWriteWebhooks(EDITOR)).toBe(true);
    expect(canDeleteWebhooks(EDITOR)).toBe(false);
  });

  it("viewer is read-only", () => {
    expect(canWriteConnectedApps(VIEWER)).toBe(false);
    expect(canWriteWebhooks(VIEWER)).toBe(false);
    expect(canWritePartnerKeys(VIEWER)).toBe(false);
  });
});