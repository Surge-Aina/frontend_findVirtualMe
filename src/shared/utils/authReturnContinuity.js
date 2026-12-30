import { isAuthReturnContinuityEnabled } from "@/shared/config/authReturnContinuity";
import {
  clearPostLoginStorage,
  readStoredAuthReturnPath,
  safeReturnPath,
  storePostLoginPath,
} from "@/shared/utils/safeReturnPath";

export function readReturnToFromWindowSearch() {
  if (!isAuthReturnContinuityEnabled()) return null;
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("returnTo");
}

export function destinationAfterAuth(returnTo) {
  const fromQuery = safeReturnPath(returnTo);
  if (fromQuery) return fromQuery;
  if (isAuthReturnContinuityEnabled()) {
    const stored = readStoredAuthReturnPath();
    clearPostLoginStorage();
    return stored ?? "/dashboard";
  }
  return "/dashboard";
}

export function destinationAfterSignup({ returnTo = null, embedded = false } = {}) {
  if (embedded || !isAuthReturnContinuityEnabled()) return "/dashboard";

  const hadQuery = typeof returnTo === "string" && returnTo.length > 0;
  const fromQuery = safeReturnPath(returnTo);
  if (fromQuery) {
    clearPostLoginStorage();
    return fromQuery;
  }
  if (hadQuery) {
    clearPostLoginStorage();
    return "/dashboard";
  }

  const stored = readStoredAuthReturnPath();
  clearPostLoginStorage();
  if (stored) return stored;
  return "/dashboard";
}

export function rememberAuthReturnFromQuery(returnTo) {
  if (!isAuthReturnContinuityEnabled()) return;
  const safe = safeReturnPath(returnTo);
  if (safe) storePostLoginPath(safe);
}

export function authFlowHref(basePath, returnTo) {
  const safe = safeReturnPath(returnTo);
  if (!safe) return basePath;
  return `${basePath}?returnTo=${encodeURIComponent(safe)}`;
}

export function signupHref(returnTo) {
  if (!isAuthReturnContinuityEnabled()) return "/signup";
  return authFlowHref("/signup", returnTo);
}

export function loginHref(returnTo) {
  return authFlowHref("/login", returnTo);
}

export function forgotPasswordHref(returnTo) {
  if (!isAuthReturnContinuityEnabled()) return "/forgot-password";
  return authFlowHref("/forgot-password", returnTo);
}
