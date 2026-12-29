/**
 * Maps signup API errors to short, user-facing copy (no raw server details).
 * @param {unknown} err Axios error or similar
 * @param {{ maintenanceActive?: boolean }} options
 */
export function friendlySignupError(err, { maintenanceActive = false } = {}) {
  if (maintenanceActive) {
    return "Sign-up is unavailable during maintenance. Try again later.";
  }

  if (!err?.response) {
    return "Could not reach the server. Check your connection and try again.";
  }

  const status = err.response.status;
  const data = err.response.data || {};
  const message = typeof data.message === "string" ? data.message : "";

  if (status === 429) {
    return "Too many sign-up attempts. Please wait and try again.";
  }

  if (status === 503 || data.code === "MAINTENANCE") {
    return "Sign-up is temporarily unavailable. Try again later.";
  }

  if (status === 400 && /already exists/i.test(message)) {
    return "An account with this email already exists. Sign in or use a different email.";
  }

  if (status === 409 || data.error === "conflict") {
    if (/username/i.test(message)) {
      return "That username is already taken. Choose another.";
    }
    return "An account with this email already exists. Sign in or use a different email.";
  }

  if (status >= 500) {
    return "Something went wrong on our end. Please try again later.";
  }

  return "Sign up failed. Please try again.";
}