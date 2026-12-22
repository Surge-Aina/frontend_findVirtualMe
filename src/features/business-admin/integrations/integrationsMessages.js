export function integrationsErrorMessage(error, fallback = "Something went wrong") {
  const data = error?.response?.data;
  if (error?.response?.status === 503 && data?.code === "module_disabled") {
    return "Integrations are disabled on the server for this environment.";
  }
  if (error?.response?.status === 501 && data?.code === "not_implemented") {
    return "Not available";
  }
  if (error?.response?.status === 409 && data?.code === "endpoint_disabled") {
    return "This endpoint is disabled. Enable it before sending a test event.";
  }
  return data?.detail || data?.message || data?.error || error?.message || fallback;
}

export function signingSecretGraceStatus(endpoint, now = new Date()) {
  if (!endpoint?.secretRotatedAt) return "No rotation in progress";
  const expiresAt = endpoint.previousSecretExpiresAt
    ? new Date(endpoint.previousSecretExpiresAt)
    : null;
  if (!expiresAt) return `Rotated ${formatWhen(endpoint.secretRotatedAt)}`;
  if (expiresAt > now) {
    return `Grace window: previous secret valid until ${formatWhen(expiresAt)}`;
  }
  return `Rotated ${formatWhen(endpoint.secretRotatedAt)} (grace window ended)`;
}

export function formatWhen(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return String(value);
  }
}

export const SECRET_COPY_WARNING =
  "This secret is shown only once. Copy it now — it cannot be retrieved again.";

export const WEBHOOK_GRACE_OPTIONS = [
  { label: "24 hours (default)", seconds: 86400 },
  { label: "Immediate (0)", seconds: 0 },
  { label: "7 days", seconds: 604800 },
];