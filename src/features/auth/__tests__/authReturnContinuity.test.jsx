import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "@/features/auth/Login";
import SignUp from "@/features/auth/SignUp";
import { AuthContext } from "@/shared/context/AuthContext";
import { MaintenanceProvider } from "@/shared/maintenance/MaintenanceProvider";
import { storePostLoginPath } from "@/shared/utils/safeReturnPath";
import { isAuthReturnContinuityEnabled } from "@/shared/config/authReturnContinuity";
import axios from "axios";

jest.mock("@/shared/config/authReturnContinuity", () => ({
  isAuthReturnContinuityEnabled: jest.fn(() => false),
}));

jest.mock("@/features/auth/phoneLogin/PhoneLoginSection", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("axios");

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

describe("auth return continuity", () => {
  const renderLogin = (entry = "/login") =>
    render(
      <MemoryRouter initialEntries={[entry]}>
        <MaintenanceProvider>
          <AuthContext.Provider value={{ login: jest.fn().mockResolvedValue(undefined), setUserAfterLogin: jest.fn() }}>
            <Login />
          </AuthContext.Provider>
        </MaintenanceProvider>
      </MemoryRouter>
    );

  const renderSignUp = (entry = "/signup") => {
    window.history.replaceState({}, "", entry);
    return render(
      <MemoryRouter initialEntries={[entry]}>
        <MaintenanceProvider>
          <AuthContext.Provider value={{ contextLogin: jest.fn() }}>
            <SignUp />
          </AuthContext.Provider>
        </MaintenanceProvider>
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    mockNavigate.mockReset();
    sessionStorage.clear();
    isAuthReturnContinuityEnabled.mockReturnValue(false);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
  });

  describe("when disabled", () => {
    beforeEach(() => {
      isAuthReturnContinuityEnabled.mockReturnValue(false);
    });

    test("login sign-up link stays on /signup without returnTo", () => {
      renderLogin("/login?returnTo=%2Finvite%2Faccept");
      expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/signup");
    });

    test("signup navigates to /dashboard after success", async () => {
      axios.post.mockResolvedValue({ data: { token: "t", email: "a@b.co" } });
      storePostLoginPath("/invite/accept");

      renderSignUp("/signup?returnTo=%2Finvite%2Faccept");
      fireEvent.change(screen.getByPlaceholderText("Name"), { target: { value: "Ada" } });
      fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: "ada" } });
      fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "ada@test.com" } });
      fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "secret12" } });
      fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/dashboard"));
    });
  });

  describe("when enabled", () => {
    beforeEach(() => {
      isAuthReturnContinuityEnabled.mockReturnValue(true);
    });

    test("login sign-up link preserves returnTo", () => {
      renderLogin("/login?returnTo=%2Finvite%2Faccept");
      expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute(
        "href",
        "/signup?returnTo=%2Finvite%2Faccept"
      );
    });

    test("login does not store returnTo on mount", () => {
      renderLogin("/login?returnTo=%2Finvite%2Faccept");
      expect(sessionStorage.getItem("postLoginPath")).toBeNull();
    });

    test("password login without destination navigates to /dashboard", async () => {
      const login = jest.fn().mockResolvedValue(undefined);
      render(
        <MemoryRouter initialEntries={["/login"]}>
          <MaintenanceProvider>
            <AuthContext.Provider value={{ login, setUserAfterLogin: jest.fn() }}>
              <Login />
            </AuthContext.Provider>
          </MaintenanceProvider>
        </MemoryRouter>
      );

      fireEvent.change(screen.getByLabelText(/email or username/i), {
        target: { value: "owner@example.test" },
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: "secret12" },
      });
      fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/dashboard"));
    });

    test("signup navigates to /dashboard when returnTo query is invalid", async () => {
      axios.post.mockResolvedValue({ data: { token: "t", email: "a@b.co" } });

      renderSignUp("/signup?returnTo=%2F%2Fevil.example");
      fireEvent.change(screen.getByPlaceholderText("Name"), { target: { value: "Ada" } });
      fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: "ada" } });
      fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "ada@test.com" } });
      fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "secret12" } });
      fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/dashboard"));
    });

    test("signup navigates to stored return path when query is empty", async () => {
      storePostLoginPath("/oauth/consent?client_id=app");
      axios.post.mockResolvedValue({ data: { token: "t", email: "a@b.co" } });

      renderSignUp("/signup");
      fireEvent.change(screen.getByPlaceholderText("Name"), { target: { value: "Ada" } });
      fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: "ada" } });
      fireEvent.change(screen.getByPlaceholderText("Email"), { target: { value: "ada@test.com" } });
      fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "secret12" } });
      fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/oauth/consent?client_id=app"));
    });
  });
});
