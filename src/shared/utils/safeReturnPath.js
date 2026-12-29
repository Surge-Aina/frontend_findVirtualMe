import { isAuthReturnContinuityEnabled } from "@/shared/config/authReturnContinuity";

function containsAsciiControlChar(value) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

// Same-origin return paths only. Reject protocol-relative and backslash
// forms that browsers treat as a different host.
export function safeReturnPath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return null;
  if (/[\\\s]/.test(value)) return null;
  if (isAuthReturnContinuityEnabled() && containsAsciiControlChar(value)) return null;
  let url;
  try {
    url = new URL(value, "https://findvirtual.me");
  } catch {
    return null;
  }
  if (url.origin !== "https://findvirtual.me") return null;
  if (url.username || url.password) return null;
  if (!url.pathname.startsWith("/") || url.pathname.startsWith("//")) return null;
  let decoded = url.pathname;
  try {
    decoded = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
  if (decoded.startsWith("//") || decoded.includes("\\") || decoded.includes("//")) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

const POST_LOGIN_STORAGE_KEY = "postLoginPath";
const POST_LOGIN_TTL_MS = 10 * 60 * 1000;

export function clearPostLoginStorage() {
  try {
    sessionStorage.removeItem(POST_LOGIN_STORAGE_KEY);
  } catch {
    /* sessionStorage may be unavailable */
  }
}

export function storePostLoginPath(path) {
  const safe = safeReturnPath(path);
  if (!safe) return;
  sessionStorage.setItem(
    POST_LOGIN_STORAGE_KEY,
    JSON.stringify({ path: safe, exp: Date.now() + POST_LOGIN_TTL_MS })
  );
}

/** Stored safe return path, or null when missing, expired, or invalid. */
export function readStoredAuthReturnPath() {
  try {
    const raw = sessionStorage.getItem(POST_LOGIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.exp && Date.now() > parsed.exp) return null;
    return safeReturnPath(parsed?.path);
  } catch {
    return null;
  }
}

/** Read stored post-login destination without clearing session storage. */
export function readPostLoginPath() {
  return readStoredAuthReturnPath() || "/profile";
}

export function consumePostLoginPath() {
  const destination = readStoredAuthReturnPath();
  clearPostLoginStorage();
  return destination || "/profile";
}