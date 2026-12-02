import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import SuperAdminLogin from "../SuperAdminLogin";
import { AuthContext, defaultAuthContextValue } from "@/shared/context/AuthContext.jsx";
import * as accountsApi from "@/shared/api/accountsApi";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: jest.fn(),
}));

const { isAccountTeamsEnabled } = jest.requireMock("@/shared/config/accountTeams");

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

function renderPage(setUserAfterLogin = jest.fn()) {
  return render(
    <AuthContext.Provider value={{ ...defaultAuthContextValue, setUserAfterLogin }}>
      <MemoryRouter>
        <SuperAdminLogin />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("SuperAdminLogin", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isAccountTeamsEnabled.mockReturnValue(true);
  });

  it("redirects home when account teams flag is off", () => {
    isAccountTeamsEnabled.mockReturnValue(false);
    renderPage();
    expect(screen.queryByRole("heading", { name: /operator sign-in/i })).not.toBeInTheDocument();
  });

  it("stores the token via setUserAfterLogin on success", async () => {
    const setUserAfterLogin = jest.fn();
    jest.spyOn(accountsApi.superAdminApi, "login").mockResolvedValue({
      data: {
        token: "super.jwt.token",
        user: { id: "000000000000000000000001", role: "super_admin" },
      },
    });

    renderPage(setUserAfterLogin);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/email/i), "operator@example.test");
    await user.type(screen.getByLabelText(/password/i), "secret");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(setUserAfterLogin).toHaveBeenCalledWith(
        expect.objectContaining({
          token: "super.jwt.token",
          user: expect.objectContaining({ role: "super_admin" }),
        })
      );
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });
});