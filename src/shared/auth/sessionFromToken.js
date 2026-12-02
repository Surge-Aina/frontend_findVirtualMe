export function userFromStoredToken(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const segment = token.split(".")[1];
    if (!segment) return null;
    const payload = JSON.parse(atob(segment.replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    if (payload.kind === "super_admin" && payload.id) {
      return {
        id: payload.id,
        _id: payload.id,
        role: "super_admin",
      };
    }
  } catch {
    return null;
  }
  return null;
}