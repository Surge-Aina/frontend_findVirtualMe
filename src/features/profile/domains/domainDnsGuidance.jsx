import {
  ApexGuidancePanel,
  DnsRecordsTable,
} from "./customDomainUi";
import { isDomainManagementRecoveryEnabled } from "@/shared/config/domainManagementRecovery";

const STORAGE_KEY = "fvm_domain_dns_setup_v1";

export function isCloudflareProvider(provider) {
  return String(provider || "").toLowerCase() === "cloudflare";
}

export function shouldShowVercelStaticInstructions(provider) {
  return !isCloudflareProvider(provider);
}

export function isApexDomain(hostname) {
  const parts = String(hostname || "")
    .toLowerCase()
    .split(".")
    .filter(Boolean);
  return parts.length === 2;
}

export function hasDnsSetupPanelContent(setup) {
  if (!setup) return false;
  const records = Array.isArray(setup.records) ? setup.records : [];
  const dnsText = setup.instructions?.dns;
  return records.length > 0 || Boolean(dnsText && String(dnsText).trim());
}

export function listShowsVercelStaticBlock(domains, hints = {}) {
  if (!Array.isArray(domains) || domains.length === 0) return false;
  return domains.some((domain) => {
    const name = domain.domain;
    const provider = domain.provider ?? domain.hostingProvider ?? hints[name]?.provider;
    return shouldShowVercelStaticInstructions(provider);
  });
}

export function normalizeDomainHintKey(domain) {
  return String(domain || "")
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
}

export function lookupDomainDnsHint(hints, domain) {
  if (!domain || !hints || typeof hints !== "object") return null;
  if (isDomainManagementRecoveryEnabled()) {
    const normalized = normalizeDomainHintKey(domain);
    return hints[normalized] ?? hints[domain] ?? hints[String(domain).toLowerCase()] ?? null;
  }
  return hints[domain] ?? null;
}

export function guidanceForDomain(domain, hints = {}) {
  const name = domain?.domain;
  const hint = name ? lookupDomainDnsHint(hints, name) : null;
  return {
    domain: name,
    provider: domain?.provider ?? domain?.hostingProvider ?? hint?.provider,
    records: domain?.records ?? hint?.records ?? [],
    apexGuidance: domain?.apexGuidance ?? hint?.apexGuidance ?? null,
    instructions: domain?.instructions ?? hint?.instructions ?? null,
  };
}

export function domainNeedsDnsGuidance(domain, hints = {}) {
  if (!domain?.domain) return false;
  const status = String(domain.status || "").toLowerCase();
  if (status === "active") return false;
  const setup = guidanceForDomain(domain, hints);
  return (
    hasDnsSetupPanelContent(setup) ||
    shouldShowVercelStaticInstructions(setup.provider) ||
    status.includes("pending")
  );
}

export function readDomainDnsHints() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    if (!isDomainManagementRecoveryEnabled()) {
      return parsed;
    }
    const normalized = {};
    for (const [key, value] of Object.entries(parsed)) {
      const slot = normalizeDomainHintKey(key);
      if (!normalized[slot]) {
        normalized[slot] = value;
      }
    }
    return normalized;
  } catch {
    return {};
  }
}

export function clearDomainDnsHints() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function persistDomainDnsHint(domain, payload) {
  if (!domain) return;
  try {
    const all = readDomainDnsHints();
    const storageKey = isDomainManagementRecoveryEnabled()
      ? normalizeDomainHintKey(domain)
      : domain;
    all[storageKey] = {
      ...payload,
      domain: storageKey,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore quota / private mode
  }
}

export function VercelDnsConfigurationInstructions({ showApexA = true }) {
  return (
    <div
      className="border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 rounded-lg p-6"
      data-testid="vercel-dns-static"
    >
      <h3 className="text-lg font-medium text-blue-900 dark:text-blue-200 mb-3">DNS Configuration Instructions</h3>
      <div className="space-y-3 text-sm">
        <div>
          <strong className="text-blue-800 dark:text-blue-300">1. Add CNAME Record:</strong>
          <div className="mt-1 font-mono bg-white dark:bg-neutral-900 border border-blue-200 dark:border-blue-800 rounded px-3 py-2 text-gray-900 dark:text-neutral-200">
            Type: CNAME | Name: www | Value: cname.vercel-dns.com
          </div>
        </div>
        {showApexA ? (
          <div>
            <strong className="text-blue-800 dark:text-blue-300">2. Add A Record (optional):</strong>
            <div className="mt-1 font-mono bg-white dark:bg-neutral-900 border border-blue-200 dark:border-blue-800 rounded px-3 py-2 text-gray-900 dark:text-neutral-200">
              Type: A | Name: @ | Value: 76.76.21.21
            </div>
          </div>
        ) : null}
        <p className="text-blue-700 dark:text-blue-300/90 mt-3">DNS changes may take up to 24 hours to propagate.</p>
      </div>
    </div>
  );
}

export function CustomDomainDnsGuidance({ setup, titlePrefix = "DNS", includeVercelStatic = true }) {
  if (!setup?.domain) return null;

  const records = Array.isArray(setup.records) ? setup.records : [];
  const hasPanel = hasDnsSetupPanelContent(setup);
  const showVercelStatic = includeVercelStatic && shouldShowVercelStaticInstructions(setup.provider);
  const showApexA = showVercelStatic && isApexDomain(setup.domain);

  if (!hasPanel && !showVercelStatic) return null;

  return (
    <div className="mt-6 space-y-4" data-testid="custom-domain-dns-guidance">
      {hasPanel ? (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900 dark:text-neutral-100">
            {titlePrefix} for {setup.domain}
          </h4>
          {records.length > 0 ? (
            <DnsRecordsTable
              records={records}
              recoveryEnabled={isDomainManagementRecoveryEnabled()}
            />
          ) : null}
          {!records.length && setup.instructions?.dns ? (
            <p className="text-sm text-gray-600 dark:text-neutral-400">{setup.instructions.dns}</p>
          ) : null}
          <ApexGuidancePanel apexGuidance={setup.apexGuidance} />
        </div>
      ) : null}
      {showVercelStatic ? <VercelDnsConfigurationInstructions showApexA={showApexA} /> : null}
    </div>
  );
}