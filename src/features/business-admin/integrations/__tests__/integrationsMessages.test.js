import {
  integrationsErrorMessage,
  signingSecretGraceStatus,
} from "../integrationsMessages";

describe("integrationsMessages", () => {
  it("maps module_disabled and not_implemented", () => {
    expect(
      integrationsErrorMessage({
        response: { status: 503, data: { code: "module_disabled" } },
      })
    ).toMatch(/disabled on the server/);
    expect(
      integrationsErrorMessage({
        response: { status: 501, data: { code: "not_implemented" } },
      })
    ).toBe("Not available");
    expect(
      integrationsErrorMessage({
        response: { status: 409, data: { code: "endpoint_disabled" } },
      })
    ).toMatch(/disabled/);
  });

  it("describes signing secret grace window", () => {
    const future = new Date("2030-01-01T00:00:00.000Z");
    const label = signingSecretGraceStatus(
      {
        secretRotatedAt: "2029-12-31T00:00:00.000Z",
        previousSecretExpiresAt: future.toISOString(),
      },
      new Date("2029-12-31T12:00:00.000Z")
    );
    expect(label).toMatch(/Grace window/);
  });
});