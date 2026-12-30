import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "@/features/auth/Login";
import ForgotPassword from "@/features/auth/PasswordReset/ForgotPassword";
import ResetPassword from "@/features/auth/PasswordReset/ResetPassword";
import { AuthContext } from "@/shared/context/AuthContext";
import { MaintenanceProvider } from "@/shared/maintenance/MaintenanceProvider";
import { isPasswordRecoveryA11yEnabled } from "@/shared/config/passwordRecoveryA11y";
import axios from "axios";

jest.mock("@/shared/config/passwordRecoveryA11y", () => ({
  isPasswordRecoveryA11yEnabled: jest.fn(() => false),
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
    import.meta.env.VITE_BACKEND_API = "http://api.test";
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
  });

  describe("flag parity", () => {
    it("uses legacy UI when the mock reports flag off", () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(false);
      const { container } = render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      expect(container.querySelector("main")).not.toBeInTheDocument();
    });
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

    it("shows direct /forgot-password link when flag is on (ignores returnTo)", () => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      renderLogin("/login?returnTo=%2Finvite%2Faccept");
      expect(screen.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");
    });
  });

  describe("ForgotPassword flag off", () => {
    it("uses legacy shell classes without dark variant", () => {
      const { container } = render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      const card = container.querySelector(".max-w-md.w-full.p-6");
      expect(card).toBeInTheDocument();
      expect(card).toHaveClass("bg-white");
      expect(card).not.toHaveClass("dark:bg-neutral-900");
    });
  });

  describe("ForgotPassword flag on", () => {
    beforeEach(() => {
      isPasswordRecoveryA11yEnabled.mockReturnValue(true);
    });

    it("labels the email field", () => {
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /back to sign in/i })).toHaveAttribute("href", "/login");
    });

    it("validates email locally before calling the API", async () => {
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(/valid email/i);
      expect(axios.post).not.toHaveBeenCalled();
    });

    it("shows server success copy in a status region", async () => {
      axios.post.mockResolvedValue({ data: { message: "If email exists, reset link sent", success: true } });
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

    it("treats success:false on 200 as an error alert", async () => {
      axios.post.mockResolvedValue({ data: { message: "Too many requests", success: false } });
      render(
        <MemoryRouter>
          <ForgotPassword />
        </MemoryRouter>
      );
      fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "ada@example.test" } });
      fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(/too many requests/i);
    });
  });

  describe("ResetPassword", () => {
    const renderReset = (entry = "/reset-password/abc123") =>
      render(
        <MemoryRouter initialEntries={[entry]}>
          <ResetPassword />
        </MemoryRouter>
      );

    it("shows legacy redirect success copy when flag is off", async () => {
      jest.useFakeTimers();
      axios.post.mockResolvedValue({ data: {} });
      renderReset();
      fireEvent.change(screen.getByPlaceholderText("New password"), { target: { value: "Secret1!" } });
      fireEvent.change(screen.getByPlaceholderText("Confirm password"), { target: { value: "Secret1!" } });
      fireEvent.click(screen.getByRole("button", { name: /^reset password$/i }));
      await waitFor(() =>
        expect(screen.getByText("Password reset successful! Redirecting...")).toBeInTheDocument()
      );
      jest.advanceTimersByTime(2000);
      expect(mockNavigate).toHaveBeenCalledWith("/");
      jest.useRealTimers();
    });

    describe("flag on", () => {
      beforeEach(() => {
        isPasswordRecoveryA11yEnabled.mockReturnValue(true);
      });

      it("labels password fields, aria-pressed on toggles", () => {
        renderReset();
        expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
        const showNew = screen.getByRole("button", { name: /show new password/i });
        expect(showNew).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(showNew);
        expect(screen.getByRole("button", { name: /hide new password/i })).toHaveAttribute("aria-pressed", "true");
      });

      it("announces validation errors with alert", async () => {
        renderReset();
        fireEvent.click(screen.getByRole("button", { name: /reset password/i }));
        expect(await screen.findByRole("alert")).toHaveTextContent(/required/i);
      });

      it("navigates to login immediately after a successful reset", async () => {
        axios.post.mockResolvedValue({ data: { message: "Password reset successful" } });
        renderReset();
        fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "Secret1!" } });
        fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: "Secret1!" } });
        fireEvent.click(screen.getByRole("button", { name: /reset password/i }));
        await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/login"));
        expect(axios.post).toHaveBeenCalled();
      });

      it("offers forgot-password link on invalid token without raw server text", async () => {
        axios.post.mockRejectedValue({
          response: { data: { message: "INTERNAL TOKEN HASH 9f3a" } },
        });
        renderReset();
        fireEvent.change(screen.getByLabelText(/^new password$/i), { target: { value: "Secret1!" } });
        fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: "Secret1!" } });
        fireEvent.click(screen.getByRole("button", { name: /reset password/i }));
        expect(await screen.findByRole("alert")).toHaveTextContent(/invalid or has expired/i);
        expect(screen.queryByText(/INTERNAL TOKEN/i)).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: /request a new reset link/i })).toHaveAttribute(
          "href",
          "/forgot-password"
        );
      });
    });
  });
});