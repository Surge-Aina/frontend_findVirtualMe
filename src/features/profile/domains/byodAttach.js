import { isPlatformHost, normalizeHostname } from "@/shared/utils/platformHosts";

const HOSTNAME_LABEL = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)$/i;

const RESERVED_EXTRA_HOSTS = new Set([
  "findvirtualme.com",
  "www.findvirtualme.com",
  "www.findvirtual.me",
  "railway.app",
  "vercel.app",
]);

function isReservedByodHost(hostname, platformHostsEnv) {
  const host = normalizeHostname(hostname);
  if (!host) return true;
  if (isPlatformHost(host, platformHostsEnv)) return true;
  if (RESERVED_EXTRA_HOSTS.has(host)) return true;
  for (const suffix of ["railway.app", "vercel.app"]) {
    if (host === suffix || host.endsWith(`.${suffix}`) || host.endsWith(".up.railway.app")) {
      return true;
    }
  }
  if (host.endsWith(".findvirtual.me") || host.endsWith(".findvirtualme.com")) {
    return true;
  }
  return false;
}

function isIpv4(host) {
  return /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
}

function isIpv6(host) {
  return host.includes(":") && !/^\d+$/.test(host.split(":").pop());
}

function hasExplicitPortInUrl(raw) {
  if (!/^https?:\/\//i.test(raw)) {
    return /:\d+$/.test(raw.split(/[/?#]/)[0].trim());
  }
  return /^https?:\/\/[^/]*:\d+/i.test(raw);
}

function parseHttpHttpsHostname(raw) {
  if (hasExplicitPortInUrl(raw)) {
    return { ok: false, error: "Invalid domain format" };
  }
  try {
    const url = new URL(raw);
    if (url.username || url.password) {
      return { ok: false, error: "Invalid domain format" };
    }
    return { ok: true, hostname: url.hostname };
  } catch {
    return { ok: false, error: "Invalid domain format" };
  }
}

/**
 * Normalize user-entered BYOD hostname input (display / draft value).
 */
export function normalizeByodHostnameInput(input) {
  if (input == null) return "";
  let raw = Array.isArray(input) ? input.join("") : String(input);
  raw = raw.trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    const parsed = parseHttpHttpsHostname(raw);
    if (!parsed.ok) return "";
    raw = parsed.hostname;
  } else if (raw.includes("://")) {
    return "";
  }
  return raw
    .toLowerCase()
    .replace(/\/.*$/, "")
    .replace(/\.$/, "");
}

/**
 * @returns {{ ok: true, hostname: string } | { ok: false, error: string }}
 */
export function validateByodHostname(input, env = import.meta.env) {
  if (input == null || input === "") {
    return { ok: false, error: "Domain is required" };
  }

  let raw = Array.isArray(input) ? input.join("") : String(input);
  raw = raw.trim();
  if (!raw) {
    return { ok: false, error: "Domain is required" };
  }

  if (raw.includes("*")) {
    return { ok: false, error: "Invalid domain format" };
  }
  if (/^https?:\/\//i.test(raw)) {
    const parsed = parseHttpHttpsHostname(raw);
    if (!parsed.ok) {
      return parsed;
    }
    raw = parsed.hostname;
  } else if (raw.includes("://")) {
    return { ok: false, error: "Invalid domain format" };
  } else if (raw.includes("/") || raw.includes("?") || raw.includes("#") || raw.includes("@")) {
    return { ok: false, error: "Invalid domain format" };
  }

  let host = normalizeByodHostnameInput(raw);
  if (isIpv6(host) || isIpv4(host)) {
    return { ok: false, error: "Invalid domain format" };
  }
  if (hasExplicitPortInUrl(raw)) {
    return { ok: false, error: "Invalid domain format" };
  }
  if (host.includes("..")) {
    return { ok: false, error: "Invalid domain format" };
  }

  const labels = host.split(".");
  if (labels.length < 2 || labels.some((label) => !label)) {
    return { ok: false, error: "Invalid domain format" };
  }
  if (host.length > 253) {
    return { ok: false, error: "Invalid domain format" };
  }
  for (const label of labels) {
    if (!HOSTNAME_LABEL.test(label)) {
      return { ok: false, error: "Invalid domain format" };
    }
  }

  if (isReservedByodHost(host, env.VITE_PLATFORM_HOSTS)) {
    return { ok: false, error: "Domain is not allowed" };
  }

  return { ok: true, hostname: host };
}

export function portfolioAttachOptionLabel(option) {
  if (!option) return "Portfolio";
  const type = option.portfolioType || option.template || "Portfolio";
  const title = option.title || option.portfolioTitle || option.businessName || option.name;
  if (title && title !== type) {
    return `${title} (${type})`;
  }
  return type;
}

/**
 * Merge legacy `user.portfolios` entries with `/api/portfolios/mine` rows for attach UI.
 */
export function mergeAttachPortfolioOptions(legacyEntries = [], minePortfolios = []) {
  const map = new Map();

  for (const entry of legacyEntries) {
    const portfolioId = entry?.portfolioId;
    if (!portfolioId) continue;
    const key = String(portfolioId);
    map.set(key, {
      portfolioId: key,
      portfolioType: entry.portfolioType || "Portfolio",
      _id: entry._id,
    });
  }

  for (const row of minePortfolios) {
    const portfolioId = row?._id || row?.id;
    if (!portfolioId) continue;
    const key = String(portfolioId);
    const prev = map.get(key);
    map.set(key, {
      portfolioId: key,
      portfolioType: row.template || row.portfolioType || prev?.portfolioType || "Portfolio",
      title: row.title || row.businessName || row.name || prev?.title,
      _id: prev?._id || key,
    });
  }

  return Array.from(map.values());
}

const BYOD_GENERIC_SERVER_ERROR =
  "We could not complete that request right now. Please try again later.";

function clientErrorText(data) {
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof data?.error === "string" && data.error.trim()) {
    return data.error.trim();
  }
  return null;
}

function isClientErrorResponse(error) {
  const status = error?.response?.status;
  if (status >= 400 && status < 500) return true;
  if (error?.response && status == null && clientErrorText(error.response.data)) {
    return true;
  }
  return false;
}

export function byodCustomDomainErrorMessage(error) {
  const data = error?.response?.data;
  if (isClientErrorResponse(error)) {
    return clientErrorText(data) || "Failed to add domain";
  }
  const status = error?.response?.status;
  if (!error?.response || status >= 500) {
    return BYOD_GENERIC_SERVER_ERROR;
  }
  return "Failed to add domain";
}

export function attachmentErrorMessage(error) {
  const data = error?.response?.data;
  if (isClientErrorResponse(error)) {
    return clientErrorText(data) || "Failed to attach domain";
  }
  const status = error?.response?.status;
  if (!error?.response || status >= 500) {
    return BYOD_GENERIC_SERVER_ERROR;
  }
  return "Failed to attach domain";
}