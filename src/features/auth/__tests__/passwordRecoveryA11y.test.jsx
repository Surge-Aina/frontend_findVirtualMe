import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "@/features/auth/Login";
import ForgotPassword from "@/features/auth/PasswordReset/ForgotPassword";
import ResetPassword from "@/features/auth/PasswordReset/ResetPassword";
import { AuthContext } from "@/shared/context/AuthContext";
import { MaintenanceProvider } from "@/shared/maintenance/MaintenanceProvider";
import { isPasswordRecoveryA11yEnabled } from "@/shared/config/passwordRecoveryA11y";
import { isAuthReturnContinuityEnabled } from "@/shared/config/authReturnContinuity";
import axios from "axios";

jest.mock("@/shared/config/passwordRecoveryA11y", () => ({
  isPasswordRecoveryA11yEnabled: jest.fn(() => false),
}));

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

describe("password recovery a11y", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isPasswordRecoveryA11yEnabled.mockReturnValue(false);
    isAuthReturnContinuityEnabled.mockReturnValue(false);
    import.meta.env.VITE_BACKEND_API = "http://api.test";
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
  });

  describe("Login forgot-password link", () => {
    const renderLogin = (entry = "/login") =>
      render(
        <MemoryRouter initialEntries={[entry]}>
          <MaintenanceProvider>
            <AuthContext.Provider value={{ login: jest.fn(), setUserAfterLogin: jest.fn() }}>
              <Login />
            </AuthContext.Provider>
          </MaintenanceProvider>
        </MemoryRouter>
      );

    it("hides forgot password link when flag is off", () => {
      renderLogin();
      expect(screen.queryByRole("link", { name: /forgot password/i })).not.toBeInTheDocument();
    });

    it("shows forgot password link when flag is on", () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      renderLogin();
      expect(screen.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");
    });

    it("preserves returnTo on forgot password link when auth return continuity is on", () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      isAuthReturnContinuityEnabled.mockReturnValue(true);
      renderLogin("/login?returnTo=%2Finvite%2Faccept");
      expect(screen.getByRole("link", { name: /forgot password/i })).toHaveAttribute(
        "href",
        "/forgot-password?returnTo=%2Finvite%2Faccept"
      );
    });
  });

  describe("ForgotPassword", () => {
    it("labels the email field when flag is on", () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /back to sign in/i })).toHaveAttribute("href", "/login");
    });

    it("validates email locally before calling the API", async () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(/valid email/i);
      expect(axios.post).not.toHaveBeenCalled();
    });

    it("shows generic success copy in a status region", async () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      axios.post.mockResolvedValue({ data: { message: "If email exists, reset link sent" } });
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "ada@example.test" } });
      fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
      await waitFor(() => {
        expect(screen.getByRole("status")).toHaveTextContent(/if email exists/i);
      });
      expect(axios.post).toHaveBeenCalledWith("http://api.test/api/auth/forgot-password", {
        email: "ada@example.test",
      });
    });
  });

  describe("ResetPassword", () => {
    const renderReset = (entry = "/reset-password/abc123") =>
      render(
        <MemoryRouter initialEntries={[entry]}>
          <ResetPassword />
        </MemoryRouter>
      );

    it("labels password fields and toggles when flag is on", () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      renderReset();
      expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /show new password/i }));
      expect(screen.getByRole("button", { name: /hide new password/i })).toBeInTheDocument();
    });

    it("announces validation errors with alert", async () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      renderReset();
      fireEvent.click(screen.getByRole("button", { name: /reset password/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(/required/i);
    });

    it("navigates to login after a successful reset when flag is on", async () => {
      jest.useFakeTimers();
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      axios.post.mockResolvedValue({ data: { message: "Password reset successful" } });
      renderReset();
      fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "Secret1!" } });
      fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: "Secret1!" } });
      fireEvent.click(screen.getByRole("button", { name: /reset password/i }));
      await waitFor(() => expect(axios.post).toHaveBeenCalled());
      jest.advanceTimersByTime(2000);
      expect(mockNavigate).toHaveBeenCalledWith("/login");
      jest.useRealTimers();
    });
  });
});
