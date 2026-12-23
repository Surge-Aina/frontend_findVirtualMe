import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminIntegrationsModuleEnabled } from "@/shared/config/sharedAdminIntegrations";
import { sharedAdminIntegrationsApi } from "@/shared/api/sharedAdminIntegrationsApi";
import { accountsApi } from "@/shared/api/accountsApi";
import { logApiError } from "@/shared/api/safeLog";
import SecretRevealModal from "@/features/developer/SecretRevealModal";
import {
  SECRET_COPY_WARNING,
  WEBHOOK_GRACE_OPTIONS,
  formatWhen,
  integrationsErrorMessage,
  signingSecretGraceStatus,
} from "../integrations/integrationsMessages";
import {
  canDeleteConnectedApps,
  canDeletePartnerKeys,
  canDeleteWebhooks,
  canReadConnectedApps,
  canReadInboundEvents,
  canReadPartnerKeys,
  canReadWebhooks,
  canWriteConnectedApps,
  canWritePartnerKeys,
  canWriteWebhooks,
} from "../integrations/integrationsPermissions";
import { businessAdminTableHeaderProps } from "@/shared/config/businessAdminA11y";

const TABS = {
  apps: "apps",
  keys: "keys",
  endpoints: "endpoints",
  deliveries: "deliveries",
  inbound: "inbound",
};

function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `idem_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function ModuleOff() {
  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
      <p className="text-sm text-slate-600 dark:text-neutral-400">
        Connected apps are disabled for this build. Enable{" "}
        <code className="text-xs">VITE_BUSINESS_ADMIN_ENABLED=true</code> and{" "}
        <code className="text-xs">VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED=true</code>.
      </p>
    </section>
  );
}

export default function BusinessAdminIntegrations() {
  const { activeAccountId } = useContext(AccountContext);
  const moduleOn = isSharedAdminIntegrationsModuleEnabled();
  const teamsOn = isAccountTeamsEnabled();

  const [permissions, setPermissions] = useState([]);
  const [moduleDisabledServer, setModuleDisabledServer] = useState(false);
  const [tab, setTab] = useState(TABS.apps);
  const [secretReveal, setSecretReveal] = useState(null);

  const [integrations, setIntegrations] = useState([]);
  const [integrationsCursor, setIntegrationsCursor] = useState(null);
  const [loadingIntegrations, setLoadingIntegrations] = useState(false);

  const [partnerKeys, setPartnerKeys] = useState([]);
  const [keysCursor, setKeysCursor] = useState(null);

  const [endpoints, setEndpoints] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);

  const [deliveries, setDeliveries] = useState([]);
  const [deliveriesCursor, setDeliveriesCursor] = useState(null);
  const [deliveryDetail, setDeliveryDetail] = useState(null);

  const [inbound, setInbound] = useState([]);
  const [inboundCursor, setInboundCursor] = useState(null);
  const [inboundDetail, setInboundDetail] = useState(null);

  const [expandedIntegration, setExpandedIntegration] = useState(null);
  const [linksByIntegration, setLinksByIntegration] = useState({});

  const canAppsRead = canReadConnectedApps(permissions);
  const canAppsWrite = canWriteConnectedApps(permissions);
  const canAppsDelete = canDeleteConnectedApps(permissions);
  const canKeysRead = canReadPartnerKeys(permissions);
  const canKeysWrite = canWritePartnerKeys(permissions);
  const canKeysDelete = canDeletePartnerKeys(permissions);
  const canHooksRead = canReadWebhooks(permissions);
  const canHooksWrite = canWriteWebhooks(permissions);
  const canHooksDelete = canDeleteWebhooks(permissions);
  const canInboundRead = canReadInboundEvents(permissions);

  const visibleTabs = useMemo(() => {
    const list = [];
    if (canAppsRead) list.push(TABS.apps);
    if (canKeysRead) list.push(TABS.keys);
    if (canHooksRead) list.push(TABS.endpoints);
    if (canHooksRead) list.push(TABS.deliveries);
    if (canInboundRead) list.push(TABS.inbound);
    return list;
  }, [canAppsRead, canHooksRead, canInboundRead, canKeysRead]);

  useEffect(() => {
    if (visibleTabs.length && !visibleTabs.includes(tab)) setTab(visibleTabs[0]);
  }, [tab, visibleTabs]);

  const handleApiError = useCallback((error, context, fallback) => {
    if (error?.response?.status === 503 && error?.response?.data?.code === "module_disabled") {
      setModuleDisabledServer(true);
      return;
    }
    logApiError(error, context);
    toast.error(integrationsErrorMessage(error, fallback));
  }, []);

  const loadPermissions = useCallback(async () => {
    if (!moduleOn || !teamsOn || !activeAccountId) return;
    try {
      const res = await sharedAdminIntegrationsApi.getMyPermissions(activeAccountId);
      setPermissions(Array.isArray(res.data?.permissions) ? res.data.permissions : []);
      setModuleDisabledServer(false);
    } catch (error) {
      handleApiError(error, "integrations_permissions", "Could not load permissions");
    }
  }, [activeAccountId, handleApiError, moduleOn, teamsOn]);

  const fetchIntegrations = useCallback(
    async ({ cursor, append } = {}) => {
      if (!activeAccountId || !canAppsRead) return;
      setLoadingIntegrations(true);
      try {
        const res = await sharedAdminIntegrationsApi.listIntegrations(activeAccountId, {
          limit: 25,
          ...(cursor ? { cursor } : {}),
        });
        const items = res.data?.items || [];
        setIntegrations((prev) => (append ? [...prev, ...items] : items));
        setIntegrationsCursor(res.data?.nextCursor || null);
      } catch (error) {
        handleApiError(error, "integrations_list", "Could not load connected apps");
      } finally {
        setLoadingIntegrations(false);
      }
    },
    [activeAccountId, canAppsRead, handleApiError]
  );

  const fetchPartnerKeys = useCallback(
    async ({ cursor, append } = {}) => {
      if (!activeAccountId || !canKeysRead) return;
      try {
        const res = await sharedAdminIntegrationsApi.listPartnerKeys(activeAccountId, {
          limit: 25,
          ...(cursor ? { cursor } : {}),
        });
        const items = res.data?.items || [];
        setPartnerKeys((prev) => (append ? [...prev, ...items] : items));
        setKeysCursor(res.data?.nextCursor || null);
      } catch (error) {
        handleApiError(error, "partner_keys_list", "Could not load partner API keys");
      }
    },
    [activeAccountId, canKeysRead, handleApiError]
  );

  const fetchEndpoints = useCallback(async () => {
    if (!activeAccountId || !canHooksRead) return;
    try {
      const [typesRes, listRes] = await Promise.all([
        sharedAdminIntegrationsApi.listWebhookEventTypes(activeAccountId),
        sharedAdminIntegrationsApi.listWebhookEndpoints(activeAccountId, { limit: 50 }),
      ]);
      setEventTypes((typesRes.data?.items || []).filter((row) => row.type !== "webhook.test"));
      setEndpoints(listRes.data?.items || []);
    } catch (error) {
      handleApiError(error, "webhook_endpoints", "Could not load webhook endpoints");
    }
  }, [activeAccountId, canHooksRead, handleApiError]);

  const fetchDeliveries = useCallback(
    async ({ cursor, append } = {}) => {
      if (!activeAccountId || !canHooksRead) return;
      try {
        const res = await sharedAdminIntegrationsApi.listWebhookDeliveries(activeAccountId, {
          limit: 25,
          ...(cursor ? { cursor } : {}),
        });
        const items = res.data?.items || [];
        setDeliveries((prev) => (append ? [...prev, ...items] : items));
        setDeliveriesCursor(res.data?.nextCursor || null);
      } catch (error) {
        handleApiError(error, "webhook_deliveries", "Could not load deliveries");
      }
    },
    [activeAccountId, canHooksRead, handleApiError]
  );

  const fetchInbound = useCallback(
    async ({ cursor, append } = {}) => {
      if (!activeAccountId || !canInboundRead) return;
      try {
        const res = await sharedAdminIntegrationsApi.listInboundEvents(activeAccountId, {
          limit: 25,
          ...(cursor ? { cursor } : {}),
        });
        const items = res.data?.items || [];
        setInbound((prev) => (append ? [...prev, ...items] : items));
        setInboundCursor(res.data?.nextCursor || null);
      } catch (error) {
        handleApiError(error, "inbound_events", "Could not load inbound events");
      }
    },
    [activeAccountId, canInboundRead, handleApiError]
  );

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  useEffect(() => {
    if (!activeAccountId || moduleDisabledServer) return;
    if (tab === TABS.apps && canAppsRead) fetchIntegrations();
    if (tab === TABS.keys && canKeysRead) fetchPartnerKeys();
    if (tab === TABS.endpoints && canHooksRead) fetchEndpoints();
    if (tab === TABS.deliveries && canHooksRead) fetchDeliveries();
    if (tab === TABS.inbound && canInboundRead) fetchInbound();
  }, [
    activeAccountId,
    canAppsRead,
    canHooksRead,
    canInboundRead,
    canKeysRead,
    fetchDeliveries,
    fetchEndpoints,
    fetchInbound,
    fetchIntegrations,
    fetchPartnerKeys,
    moduleDisabledServer,
    tab,
  ]);

  const loadLinks = async (integrationId) => {
    if (!activeAccountId) return;
    try {
      const res = await sharedAdminIntegrationsApi.listIntegrationLinks(activeAccountId, integrationId, {
        limit: 50,
      });
      setLinksByIntegration((prev) => ({ ...prev, [integrationId]: res.data?.items || [] }));
    } catch (error) {
      handleApiError(error, "integration_links", "Could not load app links");
    }
  };

  const toggleIntegrationPanel = async (integrationId) => {
    if (expandedIntegration === integrationId) {
      setExpandedIntegration(null);
      return;
    }
    setExpandedIntegration(integrationId);
    await loadLinks(integrationId);
  };

  if (!moduleOn) return <ModuleOff />;

  if (!teamsOn) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Account teams must be enabled to manage integrations.
        </p>
      </section>
    );
  }

  if (!activeAccountId) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">Select a workspace to manage integrations.</p>
      </section>
    );
  }

  if (moduleDisabledServer) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 space-y-2">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Connected apps</h2>
        <p className="text-sm text-slate-600 dark:text-neutral-400" role="status">
          Integrations are disabled on the server for this environment (
          <code className="text-xs">SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED</code>).
        </p>
      </section>
    );
  }

  if (!visibleTabs.length) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Connected apps</h2>
        <p className="text-sm text-slate-600 dark:text-neutral-400 mt-2">
          Your role does not include integrations access. Ask an account admin if you need access.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Connected apps</h2>
        <p className="text-sm text-slate-600 dark:text-neutral-400 mt-1">
          Integrations, partner API keys, outbound webhooks, delivery logs, and inbound events.
        </p>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-neutral-700 pb-2">
        {canAppsRead ? (
          <TabButton active={tab === TABS.apps} onClick={() => setTab(TABS.apps)} label="Connected apps" />
        ) : null}
        {canKeysRead ? (
          <TabButton active={tab === TABS.keys} onClick={() => setTab(TABS.keys)} label="Partner API keys" />
        ) : null}
        {canHooksRead ? (
          <TabButton active={tab === TABS.endpoints} onClick={() => setTab(TABS.endpoints)} label="Webhook endpoints" />
        ) : null}
        {canHooksRead ? (
          <TabButton active={tab === TABS.deliveries} onClick={() => setTab(TABS.deliveries)} label="Deliveries" />
        ) : null}
        {canInboundRead ? (
          <TabButton active={tab === TABS.inbound} onClick={() => setTab(TABS.inbound)} label="Inbound events" />
        ) : null}
      </nav>

      {tab === TABS.apps ? (
        <ConnectedAppsTab
          integrations={integrations}
          loading={loadingIntegrations}
          nextCursor={integrationsCursor}
          onLoadMore={() => fetchIntegrations({ cursor: integrationsCursor, append: true })}
          canWrite={canAppsWrite}
          canDelete={canAppsDelete}
          expandedIntegration={expandedIntegration}
          linksByIntegration={linksByIntegration}
          onToggleExpand={toggleIntegrationPanel}
          onConnect={async (body) => {
            const idempotencyKey = newIdempotencyKey();
            const res = await sharedAdminIntegrationsApi.createIntegration(activeAccountId, body, {
              idempotencyKey,
            });
            if (res.data?.inboundWebhookSecret) {
              setSecretReveal({
                title: "Inbound signing secret",
                secret: res.data.inboundWebhookSecret,
                warning: SECRET_COPY_WARNING,
              });
            }
            toast.success("App connected");
            await fetchIntegrations();
          }}
          onTest={async (integrationId) => {
            try {
              await sharedAdminIntegrationsApi.testIntegration(activeAccountId, integrationId);
              toast.success("Connectivity check completed");
            } catch (error) {
              const msg = integrationsErrorMessage(error, "Connectivity check failed");
              toast.info(msg);
            }
          }}
          onDisconnect={async (integrationId) => {
            await sharedAdminIntegrationsApi.disconnectIntegration(activeAccountId, integrationId);
            toast.success("Disconnected");
            await fetchIntegrations();
          }}
          onRotate={async (integrationId, body) => {
            const res = await sharedAdminIntegrationsApi.rotateIntegration(
              activeAccountId,
              integrationId,
              body
            );
            if (res.data?.inboundWebhookSecret) {
              setSecretReveal({
                title: "New inbound signing secret",
                secret: res.data.inboundWebhookSecret,
                warning: SECRET_COPY_WARNING,
              });
            }
            toast.success("Credentials rotated");
            await fetchIntegrations();
          }}
          onLink={async (integrationId, appId, externalRef) => {
            await sharedAdminIntegrationsApi.linkApp(activeAccountId, integrationId, appId, {
              externalRef: externalRef || null,
            });
            toast.success("App linked");
            await loadLinks(integrationId);
          }}
          onUnlink={async (integrationId, appId) => {
            await sharedAdminIntegrationsApi.unlinkApp(activeAccountId, integrationId, appId);
            toast.success("App unlinked");
            await loadLinks(integrationId);
          }}
          onError={handleApiError}
          accountId={activeAccountId}
        />
      ) : null}

      {tab === TABS.keys ? (
        <PartnerKeysTab
          keys={partnerKeys}
          nextCursor={keysCursor}
          onLoadMore={() => fetchPartnerKeys({ cursor: keysCursor, append: true })}
          canWrite={canKeysWrite}
          canDelete={canKeysDelete}
          onCreate={async (name) => {
            const res = await sharedAdminIntegrationsApi.createPartnerKey(activeAccountId, { name });
            if (res.data?.apiKey) {
              setSecretReveal({
                title: "Partner API key",
                secret: res.data.apiKey,
                warning: SECRET_COPY_WARNING,
              });
            }
            toast.success("Partner key created");
            await fetchPartnerKeys();
          }}
          onRevoke={async (keyId) => {
            await sharedAdminIntegrationsApi.revokePartnerKey(activeAccountId, keyId);
            toast.success("Key revoked");
            await fetchPartnerKeys();
          }}
          onError={handleApiError}
        />
      ) : null}

      {tab === TABS.endpoints ? (
        <WebhookEndpointsTab
          endpoints={endpoints}
          eventTypes={eventTypes}
          canWrite={canHooksWrite}
          canDelete={canHooksDelete}
          onRefresh={fetchEndpoints}
          onCreate={async (body) => {
            const res = await sharedAdminIntegrationsApi.createWebhookEndpoint(activeAccountId, body);
            if (res.data?.signingSecret) {
              setSecretReveal({
                title: "Webhook signing secret",
                secret: res.data.signingSecret,
                warning: SECRET_COPY_WARNING,
              });
            }
            toast.success("Endpoint created");
            await fetchEndpoints();
          }}
          onUpdate={async (endpointId, body) => {
            await sharedAdminIntegrationsApi.updateWebhookEndpoint(activeAccountId, endpointId, body);
            toast.success("Endpoint updated");
            await fetchEndpoints();
          }}
          onDelete={async (endpointId) => {
            await sharedAdminIntegrationsApi.deleteWebhookEndpoint(activeAccountId, endpointId);
            toast.success("Endpoint deleted");
            await fetchEndpoints();
          }}
          onTest={async (endpointId) => {
            try {
              await sharedAdminIntegrationsApi.testWebhookEndpoint(activeAccountId, endpointId);
              toast.success("Test event queued");
              setTab(TABS.deliveries);
            } catch (error) {
              toast.error(integrationsErrorMessage(error, "Could not send test event"));
            }
          }}
          onRotate={async (endpointId, gracePeriodSeconds) => {
            const res = await sharedAdminIntegrationsApi.rotateWebhookSecret(activeAccountId, endpointId, {
              gracePeriodSeconds,
            });
            if (res.data?.signingSecret) {
              setSecretReveal({
                title: "New webhook signing secret",
                secret: res.data.signingSecret,
                warning: SECRET_COPY_WARNING,
              });
            }
            toast.success("Signing secret rotated");
            await fetchEndpoints();
          }}
          onError={handleApiError}
        />
      ) : null}

      {tab === TABS.deliveries ? (
        <DeliveriesTab
          deliveries={deliveries}
          nextCursor={deliveriesCursor}
          onLoadMore={() => fetchDeliveries({ cursor: deliveriesCursor, append: true })}
          detail={deliveryDetail}
          canWrite={canHooksWrite}
          onSelect={async (deliveryId) => {
            const res = await sharedAdminIntegrationsApi.getWebhookDelivery(activeAccountId, deliveryId);
            setDeliveryDetail(res.data);
          }}
          onRedeliver={async (deliveryId) => {
            await sharedAdminIntegrationsApi.redeliverWebhook(activeAccountId, deliveryId);
            toast.success("Redelivery queued");
            const res = await sharedAdminIntegrationsApi.getWebhookDelivery(activeAccountId, deliveryId);
            setDeliveryDetail(res.data);
            await fetchDeliveries();
          }}
          onError={handleApiError}
        />
      ) : null}

      {tab === TABS.inbound ? (
        <InboundTab
          items={inbound}
          nextCursor={inboundCursor}
          onLoadMore={() => fetchInbound({ cursor: inboundCursor, append: true })}
          detail={inboundDetail}
          onSelect={async (provider, eventId) => {
            const res = await sharedAdminIntegrationsApi.getInboundEvent(activeAccountId, provider, eventId);
            setInboundDetail(res.data);
          }}
        />
      ) : null}

      {secretReveal ? (
        <SecretRevealModal
          title={secretReveal.title}
          warning={secretReveal.warning}
          secret={secretReveal.secret}
          note={secretReveal.note}
          onClose={() => setSecretReveal(null)}
        />
      ) : null}
    </div>
  );
}

function TabButton({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
        active
          ? "bg-blue-600 text-white"
          : "bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-200"
      }`}
    >
      {label}
    </button>
  );
}

function ConnectedAppsTab({
  integrations,
  loading,
  nextCursor,
  onLoadMore,
  canWrite,
  canDelete,
  expandedIntegration,
  linksByIntegration,
  onToggleExpand,
  onConnect,
  onTest,
  onDisconnect,
  onRotate,
  onLink,
  onUnlink,
  onError,
  accountId,
}) {
  const [provider, setProvider] = useState("acme");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [externalRef, setExternalRef] = useState("default");
  const [saving, setSaving] = useState(false);
  const [portfolios, setPortfolios] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await accountsApi.listPortfolios(accountId);
        if (!cancelled) setPortfolios(Array.isArray(res.data?.items) ? res.data.items : res.data?.portfolios || []);
      } catch {
        /* optional helper list */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accountId]);

  const submitConnect = async (e) => {
    e.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    try {
      await onConnect({
        provider: provider.trim(),
        apiKey: apiKey.trim(),
        ...(apiSecret.trim() ? { apiSecret: apiSecret.trim() } : {}),
        externalRef: externalRef.trim() || "default",
      });
      setApiKey("");
      setApiSecret("");
    } catch (error) {
      onError(error, "connect_integration", "Could not connect app");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 space-y-6">
      {canWrite ? (
        <form onSubmit={submitConnect} className="space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-neutral-100">Connect app</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Provider slug
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-neutral-800"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                required
              />
            </label>
            <label className="text-sm">
              External ref
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-neutral-800"
                value={externalRef}
                onChange={(e) => setExternalRef(e.target.value)}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              API key
              <input
                type="password"
                autoComplete="off"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-neutral-800"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
            </label>
            <label className="text-sm sm:col-span-2">
              API secret (optional)
              <input
                type="password"
                autoComplete="off"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-neutral-800"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Connecting…" : "Connect"}
          </button>
        </form>
      ) : null}

      <div>
        <h3 className="font-semibold text-slate-800 dark:text-neutral-100 mb-3">Connections</h3>
        {loading && integrations.length === 0 ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : integrations.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-neutral-400">No connected apps yet.</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-neutral-700">
            {integrations.map((row) => (
              <li key={row.id} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2 justify-between">
                  <div className="text-sm text-slate-800 dark:text-neutral-100">
                    <span className="font-medium">
                      {row.provider} / {row.externalRef}
                    </span>
                    <span className="text-xs text-slate-500 capitalize ml-2">{row.status}</span>
                    <span className="text-xs text-slate-500 ml-2">···{row.keyLast4}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="text-sm text-blue-600"
                      onClick={() => onToggleExpand(row.id)}
                    >
                      {expandedIntegration === row.id ? "Hide links" : "App links"}
                    </button>
                    {canWrite ? (
                      <button type="button" className="text-sm border rounded px-2 py-1" onClick={() => onTest(row.id)}>
                        Test
                      </button>
                    ) : null}
                    {canWrite ? (
                      <RotateCredentialsButton
                        onRotate={(body) => onRotate(row.id, body)}
                        onError={onError}
                      />
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        className="text-sm border rounded px-2 py-1 text-red-700"
                        onClick={() => onDisconnect(row.id).catch((err) => onError(err, "disconnect", "Disconnect failed"))}
                      >
                        Disconnect
                      </button>
                    ) : null}
                  </div>
                </div>
                {expandedIntegration === row.id ? (
                  <AppLinksPanel
                    links={linksByIntegration[row.id] || []}
                    portfolios={portfolios}
                    canWrite={canWrite}
                    canDelete={canDelete}
                    onLink={(appId, externalRef) => onLink(row.id, appId, externalRef)}
                    onUnlink={(appId) => onUnlink(row.id, appId)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {nextCursor ? (
          <LoadMoreButton onClick={onLoadMore} />
        ) : null}
      </div>
    </section>
  );
}

function RotateCredentialsButton({ onRotate, onError }) {
  const [open, setOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");

  if (!open) {
    return (
      <button type="button" className="text-sm border rounded px-2 py-1" onClick={() => setOpen(true)}>
        Rotate credentials
      </button>
    );
  }

  return (
    <form
      className="flex flex-wrap gap-2 items-end"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await onRotate({
            apiKey: apiKey.trim(),
            ...(apiSecret.trim() ? { apiSecret: apiSecret.trim() } : {}),
          });
          setOpen(false);
          setApiKey("");
          setApiSecret("");
        } catch (err) {
          onError(err, "rotate_integration", "Rotate failed");
        }
      }}
    >
      <input
        type="password"
        placeholder="New API key"
        className="rounded border px-2 py-1 text-sm"
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="New API secret"
        className="rounded border px-2 py-1 text-sm"
        value={apiSecret}
        onChange={(e) => setApiSecret(e.target.value)}
      />
      <button type="submit" className="text-sm bg-slate-800 text-white rounded px-2 py-1">
        Save
      </button>
      <button type="button" className="text-sm" onClick={() => setOpen(false)}>
        Cancel
      </button>
    </form>
  );
}

function AppLinksPanel({ links, portfolios, canWrite, canDelete, onLink, onUnlink }) {
  const [appId, setAppId] = useState("");
  const [externalRef, setExternalRef] = useState("");

  return (
    <div className="ml-2 border-l-2 pl-4 space-y-3">
      <h4 className="text-sm font-medium">Linked portfolios</h4>
      {links.length === 0 ? (
        <p className="text-xs text-slate-500">No links yet.</p>
      ) : (
        <ul className="text-sm space-y-1">
          {links.map((link) => (
            <li key={`${link.appId}-${link.integrationId}`} className="flex gap-2 items-center">
              <span>{link.appId}</span>
              {link.externalRef ? <span className="text-xs text-slate-500">({link.externalRef})</span> : null}
              {canDelete ? (
                <button type="button" className="text-xs text-red-600" onClick={() => onUnlink(link.appId)}>
                  Unlink
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {canWrite ? (
        <form
          className="flex flex-wrap gap-2 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            onLink(appId.trim(), externalRef.trim());
            setAppId("");
            setExternalRef("");
          }}
        >
          <label className="text-xs">
            Portfolio ID
            <input
              list="portfolio-ids"
              className="block mt-1 rounded border px-2 py-1 text-sm"
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              required
            />
          </label>
          <datalist id="portfolio-ids">
            {portfolios.map((p) => (
              <option key={p.id || p._id} value={p.id || p._id}>
                {p.title || p.name || p.slug}
              </option>
            ))}
          </datalist>
          <label className="text-xs">
            External ref
            <input
              className="block mt-1 rounded border px-2 py-1 text-sm"
              value={externalRef}
              onChange={(e) => setExternalRef(e.target.value)}
            />
          </label>
          <button type="submit" className="text-sm rounded bg-blue-600 text-white px-3 py-1">
            Link
          </button>
        </form>
      ) : null}
    </div>
  );
}

function PartnerKeysTab({ keys, nextCursor, onLoadMore, canWrite, canDelete, onCreate, onRevoke, onError }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const thProps = businessAdminTableHeaderProps();

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 space-y-4">
      {canWrite ? (
        <form
          className="flex flex-wrap gap-2 items-end"
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            try {
              await onCreate(name.trim());
              setName("");
            } catch (err) {
              onError(err, "partner_key_create", "Could not create key");
            } finally {
              setSaving(false);
            }
          }}
        >
          <label className="text-sm flex-1 min-w-[12rem]">
            Key name
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm disabled:opacity-50"
          >
            Create key
          </button>
        </form>
      ) : null}
      <table className="min-w-full text-sm text-left">
        <thead>
          <tr className="border-b text-slate-500">
            <th className="py-2 pr-4" {...thProps}>
              Name
            </th>
            <th className="py-2 pr-4" {...thProps}>
              Prefix
            </th>
            <th className="py-2 pr-4" {...thProps}>
              Last 4
            </th>
            <th className="py-2 pr-4" {...thProps}>
              Status
            </th>
            <th {...thProps} />
          </tr>
        </thead>
        <tbody>
          {keys.map((row) => (
            <tr key={row.id} className="border-b border-slate-100">
              <td className="py-2 pr-4">{row.name}</td>
              <td className="py-2 pr-4 font-mono text-xs">{row.keyPrefix}</td>
              <td className="py-2 pr-4">{row.keyLast4}</td>
              <td className="py-2 pr-4">{row.revokedAt ? "Revoked" : "Active"}</td>
              <td className="py-2 pr-4">
                {canDelete && !row.revokedAt ? (
                  <button
                    type="button"
                    className="text-red-600 text-xs"
                    onClick={() => onRevoke(row.id).catch((err) => onError(err, "revoke_key", "Revoke failed"))}
                  >
                    Revoke
                  </button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {nextCursor ? <LoadMoreButton onClick={onLoadMore} /> : null}
    </section>
  );
}

function WebhookEndpointsTab({
  endpoints,
  eventTypes,
  canWrite,
  canDelete,
  onCreate,
  onUpdate,
  onDelete,
  onTest,
  onRotate,
  onRefresh,
  onError,
}) {
  const [url, setUrl] = useState("https://hooks.example.test/webhook");
  const [description, setDescription] = useState("");
  const [selectedEvents, setSelectedEvents] = useState(["integration.connected"]);
  const [graceByEndpoint, setGraceByEndpoint] = useState({});

  const toggleEvent = (type) => {
    setSelectedEvents((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  };

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 space-y-6">
      {canWrite ? (
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await onCreate({ url: url.trim(), description: description.trim() || null, events: selectedEvents });
            } catch (err) {
              onError(err, "webhook_create", "Could not create endpoint");
            }
          }}
        >
          <h3 className="font-semibold">Create endpoint</h3>
          <input
            className="w-full rounded border px-3 py-2 text-sm"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
          <input
            className="w-full rounded border px-3 py-2 text-sm"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <fieldset className="max-h-40 overflow-y-auto border rounded p-2 text-sm">
            <legend className="px-1 text-xs text-slate-500">Event types</legend>
            {eventTypes.map((row) => (
              <label key={row.type} className="flex gap-2 items-start py-0.5">
                <input
                  type="checkbox"
                  checked={selectedEvents.includes(row.type)}
                  onChange={() => toggleEvent(row.type)}
                />
                <span>
                  <span className="font-mono text-xs">{row.type}</span>
                  <span className="text-slate-500 text-xs block">{row.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <button type="submit" className="rounded bg-blue-600 text-white px-4 py-2 text-sm">
            Create endpoint
          </button>
        </form>
      ) : null}

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold">Endpoints</h3>
          <button type="button" className="text-sm text-blue-600" onClick={onRefresh}>
            Refresh
          </button>
        </div>
        {endpoints.map((ep) => (
          <div key={ep.id} className="border rounded-lg p-4 space-y-2 text-sm">
            <WebhookEnabledHeader ep={ep} canWrite={canWrite} onUpdate={onUpdate} />
            <p className="text-xs text-slate-500 break-all">{ep.url}</p>
            <p className="text-xs text-slate-500">{signingSecretGraceStatus(ep)}</p>
            <p className="text-xs font-mono">{ep.events?.join(", ")}</p>
            <div className="flex flex-wrap gap-2">
              {canWrite ? (
                <button type="button" className="border rounded px-2 py-1" onClick={() => onTest(ep.id)}>
                  Send test event
                </button>
              ) : null}
              {canWrite ? (
                <>
                  <select
                    className="border rounded text-sm px-2"
                    value={graceByEndpoint[ep.id] ?? 86400}
                    onChange={(e) =>
                      setGraceByEndpoint((prev) => ({ ...prev, [ep.id]: Number(e.target.value) }))
                    }
                  >
                    {WEBHOOK_GRACE_OPTIONS.map((opt) => (
                      <option key={opt.seconds} value={opt.seconds}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="border rounded px-2 py-1"
                    onClick={() =>
                      onRotate(ep.id, graceByEndpoint[ep.id] ?? 86400).catch((err) =>
                        onError(err, "rotate_webhook_secret", "Rotate failed")
                      )
                    }
                  >
                    Rotate signing secret
                  </button>
                </>
              ) : null}
              {canDelete ? (
                <button
                  type="button"
                  className="border rounded px-2 py-1 text-red-700"
                  onClick={() => onDelete(ep.id).catch((err) => onError(err, "delete_endpoint", "Delete failed"))}
                >
                  Delete
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function WebhookEnabledHeader({ ep, canWrite, onUpdate }) {
  const [enabled, setEnabled] = useState(ep.enabled);
  useEffect(() => {
    setEnabled(ep.enabled);
  }, [ep.enabled]);

  return (
    <div className="flex flex-wrap justify-between gap-2 items-center">
      <span className="font-medium">{ep.description || ep.id}</span>
      {canWrite ? (
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={enabled}
            onChange={async (e) => {
              const next = e.target.checked;
              setEnabled(next);
              try {
                await onUpdate(ep.id, { enabled: next });
              } catch {
                setEnabled(ep.enabled);
              }
            }}
          />
          Enabled
        </label>
      ) : (
        <span className="text-xs capitalize">{ep.enabled ? "Enabled" : "Disabled"}</span>
      )}
    </div>
  );
}

function DeliveriesTab({ deliveries, nextCursor, onLoadMore, detail, canWrite, onSelect, onRedeliver, onError }) {
  const thProps = businessAdminTableHeaderProps();

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 grid lg:grid-cols-2 gap-6">
      <div>
        <h3 className="font-semibold mb-3">Delivery log</h3>
        <table className="min-w-full text-sm text-left">
          <thead>
            <tr className="border-b text-slate-500 text-xs">
              <th className="py-2 pr-2" {...thProps}>
                Event
              </th>
              <th className="py-2 pr-2" {...thProps}>
                Status
              </th>
              <th className="py-2 pr-2" {...thProps}>
                Attempts
              </th>
              <th className="py-2 pr-2" {...thProps}>
                Latency
              </th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((row) => (
              <tr
                key={row.id}
                className="border-b cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800"
                onClick={() => onSelect(row.id).catch((err) => onError(err, "delivery_detail", "Load failed"))}
              >
                <td className="py-2 pr-2 font-mono text-xs">{row.eventType}</td>
                <td className="py-2 pr-2">{row.status}</td>
                <td className="py-2 pr-2">{row.attemptCount}</td>
                <td className="py-2 pr-2">{row.lastLatencyMs == null ? "—" : `${row.lastLatencyMs} ms`}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {nextCursor ? <LoadMoreButton onClick={onLoadMore} /> : null}
      </div>
      <div>
        <h3 className="font-semibold mb-3">Detail</h3>
        {!detail ? (
          <p className="text-sm text-slate-500">Select a delivery to view payload and attempts.</p>
        ) : (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-slate-500">Status:</span> {detail.status}
            </p>
            <p>
              <span className="text-slate-500">Endpoint:</span> {detail.endpointUrl}
            </p>
            <pre className="text-xs bg-slate-100 dark:bg-neutral-800 p-3 rounded overflow-x-auto max-h-48">
              {JSON.stringify(detail.payload ?? {}, null, 2)}
            </pre>
            <h4 className="font-medium text-xs">Attempts (oldest first)</h4>
            <ol className="text-xs space-y-2 list-decimal ml-4">
              {(detail.attempts || []).map((att) => (
                <li key={att.id}>
                  #{att.attemptNumber} {att.trigger} — {att.outcome}
                  {att.httpStatus != null ? ` (HTTP ${att.httpStatus})` : ""}
                  {att.latencyMs != null ? ` · ${att.latencyMs} ms` : ""}
                  <span className="block text-slate-500">{formatWhen(att.attemptedAt)}</span>
                </li>
              ))}
            </ol>
            {canWrite ? (
              <button
                type="button"
                className="rounded bg-blue-600 text-white px-3 py-1 text-sm"
                onClick={() => onRedeliver(detail.id).catch((err) => onError(err, "redeliver", "Redeliver failed"))}
              >
                Redeliver
              </button>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

function InboundTab({ items, nextCursor, onLoadMore, detail, onSelect }) {
  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 grid lg:grid-cols-2 gap-6">
      <div>
        <h3 className="font-semibold mb-3">Inbound events</h3>
        <ul className="divide-y text-sm">
          {items.map((row) => (
            <li key={`${row.provider}-${row.eventId}`} className="py-2">
              <button
                type="button"
                className="text-left w-full hover:text-blue-600"
                onClick={() => onSelect(row.provider, row.eventId)}
              >
                <span className="font-mono text-xs">{row.provider}</span> · {row.type}
                <span className="block text-xs text-slate-500">{formatWhen(row.receivedAt)}</span>
              </button>
            </li>
          ))}
        </ul>
        {nextCursor ? <LoadMoreButton onClick={onLoadMore} /> : null}
      </div>
      <div>
        <h3 className="font-semibold mb-3">Detail</h3>
        {!detail ? (
          <p className="text-sm text-slate-500">Select an event.</p>
        ) : (
          <pre className="text-xs bg-slate-100 dark:bg-neutral-800 p-3 rounded overflow-x-auto max-h-96">
            {JSON.stringify(detail, null, 2)}
          </pre>
        )}
      </div>
    </section>
  );
}

function LoadMoreButton({ onClick }) {
  return (
    <button type="button" className="mt-4 text-sm text-blue-600 font-medium" onClick={onClick}>
      Load more
    </button>
  );
}
