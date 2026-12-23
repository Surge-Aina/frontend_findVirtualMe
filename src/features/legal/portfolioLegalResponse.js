export function isCustomPrivacyPayload(data) {
  if (!data) return false;
  if (data.source === "platform") return false;
  if (data.source === "custom") return true;
  return Boolean(String(data.privacyPolicyText || "").trim());
}

export function isCustomTermsPayload(data) {
  if (!data) return false;
  if (data.source === "platform") return false;
  if (data.source === "custom") return true;
  return Boolean(String(data.termsOfServiceText || "").trim());
}