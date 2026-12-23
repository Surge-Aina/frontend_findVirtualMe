import { isCustomPrivacyPayload, isCustomTermsPayload } from "../portfolioLegalResponse";

describe("portfolioLegalResponse", () => {
  it("detects platform vs custom payloads", () => {
    expect(isCustomPrivacyPayload({ source: "platform" })).toBe(false);
    expect(isCustomPrivacyPayload({ source: "custom", privacyPolicyText: "x" })).toBe(true);
    expect(isCustomTermsPayload({ termsOfServiceText: "y" })).toBe(true);
  });
});