import { render, waitFor } from "@testing-library/react";
import { AuthProvider } from "../AuthContext.jsx";

jest.mock("axios", () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ clear: jest.fn() }),
}));

const axios = jest.requireMock("axios");

function mockToken(payload) {
  const header = btoa(JSON.stringify({ alg: "none" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe("AuthProvider super admin session", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it("skips /api/users/me for super_admin JWTs", async () => {
    const token = mockToken({ id: "000000000000000000000001", kind: "super_admin" });
    localStorage.setItem("token", token);

    function Probe() {
      return null;
    }

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await waitFor(() => expect(axios.get).not.toHaveBeenCalled());
  });
});