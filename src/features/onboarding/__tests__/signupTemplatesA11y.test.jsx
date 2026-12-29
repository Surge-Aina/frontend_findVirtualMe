import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignUp from "@/features/auth/SignUp";
import PortfolioTemplateOptions from "@/features/onboarding/components/PortfolioTemplateOptions";
import { AuthContext } from "@/shared/context/AuthContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { MaintenanceProvider } from "@/shared/maintenance/MaintenanceProvider";
import { portfolioApi } from "@/shared/api/portfolioApi.js";
import { logApiError } from "@/shared/api/safeLog";

jest.mock("@/shared/config/onboardingSignupTemplatesA11y", () => ({
  isOnboardingSignupTemplatesA11yEnabled: jest.fn(),
}));

jest.mock("axios");
jest.mock("@/shared/api/axiosAuth.js", () => ({
  __esModule: true,
  default: { patch: jest.fn(() => Promise.resolve({ status: 200 })) },
}));
jest.mock("@/shared/api/portfolioApi.js", () => ({
  portfolioApi: { create: jest.fn() },
}));
jest.mock("@/shared/api/safeLog", () => ({
  logApiError: jest.fn(),
}));
jest.mock("@/shared/utils/portfolioEditLogger", () => ({
  logPortfolioAction: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("react-toastify", () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
  },
}));
jest.mock("react-router-dom", () => ({
  useNavigate: jest.fn(),
}));

const { isOnboardingSignupTemplatesA11yEnabled } = require("@/shared/config/onboardingSignupTemplatesA11y");
const axiosAuth = require("@/shared/api/axiosAuth.js").default;

function renderSignUp(contextLogin = jest.fn()) {
  return render(
    <MaintenanceProvider>
      <AuthContext.Provider value={{ contextLogin }}>
        <SignUp />
      </AuthContext.Provider>
    </MaintenanceProvider>
  );
}

function renderTemplateOptions(overrides = {}) {
  const refreshUser = overrides.refreshUser || jest.fn().mockResolvedValue(undefined);
  const user = overrides.user || {
    _id: "user-1",
    email: "u@test.com",
    name: "Test User",
    portfolios: [],
  };
  return render(
    <AuthContext.Provider value={{ user, refreshUser }}>
      <PortfolioTemplateOptions />
    </AuthContext.Provider>
  );
}

describe("onboarding signup templates a11y (flag ON)", () => {
  let mockNavigate;

  beforeEach(() => {
    isOnboardingSignupTemplatesA11yEnabled.mockReturnValue(true);
    mockNavigate = jest.fn();
    useNavigate.mockReturnValue(mockNavigate);
    jest.clearAllMocks();
    localStorage.setItem("token", "tok");
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    delete import.meta.env.VITE_MAINTENANCE_MODE;
  });

  describe("SignUp", () => {
    test("associates visible labels and autoComplete on fields", () => {
      renderSignUp();
      expect(screen.getByLabelText("Name")).toHaveAttribute("autoComplete", "name");
      expect(screen.getByLabelText("Username")).toHaveAttribute("autoComplete", "username");
      expect(screen.getByLabelText("Email")).toHaveAttribute("autoComplete", "email");
      expect(screen.getByLabelText("Password")).toHaveAttribute("autoComplete", "new-password");
    });

    test("shows pending label and maps duplicate username to role=alert", async () => {
      axios.post.mockRejectedValueOnce({
        response: { status: 409, data: { error: "conflict", message: "Username already in use" } },
      });

      renderSignUp();

      await userEvent.type(screen.getByLabelText("Name"), "Jane");
      await userEvent.type(screen.getByLabelText("Username"), "taken");
      await userEvent.type(screen.getByLabelText("Email"), "jane@test.com");
      await userEvent.type(screen.getByLabelText("Password"), "secret");

      fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

      expect(screen.getByRole("button", { name: /creating account/i })).toBeDisabled();

      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(/username is already taken/i);
      });
      expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/username is already taken/i));
    });

    test("success message uses role=status", async () => {
      axios.post.mockResolvedValueOnce({ data: { token: "t", email: "a@b.com" } });
      renderSignUp();

      await userEvent.type(screen.getByLabelText("Name"), "Jane");
      await userEvent.type(screen.getByLabelText("Username"), "jane");
      await userEvent.type(screen.getByLabelText("Email"), "jane@test.com");
      await userEvent.type(screen.getByLabelText("Password"), "secret");
      fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

      await waitFor(() => {
        expect(screen.getByRole("status")).toHaveTextContent(/sign up successful/i);
      });
    });
  });

  describe("PortfolioTemplateOptions", () => {
    test("renders template choices as buttons with accessible names", () => {
      renderTemplateOptions();
      expect(screen.getByRole("button", { name: /product manager/i })).toHaveAttribute("type", "button");
      expect(screen.getByRole("button", { name: /healthcare professional/i })).toBeInTheDocument();
    });

    test("maps PLAN_LIMIT without treating refreshUser failure as create failure", async () => {
      const refreshUser = jest
        .fn()
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error("refresh failed"));
      portfolioApi.create.mockRejectedValueOnce({
        response: {
          status: 402,
          data: { code: "PLAN_LIMIT", error: "Free plan allows one portfolio. Upgrade to add more." },
        },
      });

      renderTemplateOptions({ refreshUser });

      await userEvent.click(screen.getByRole("button", { name: /product manager/i }));

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Free plan allows one portfolio. Upgrade to add more.");
      });
      expect(logApiError).toHaveBeenCalledWith(expect.anything(), "Create portfolio failed");
    });

    test("creates project manager portfolio and logs refresh failure separately", async () => {
      const refreshUser = jest.fn().mockRejectedValue(new Error("refresh failed"));
      portfolioApi.create.mockResolvedValueOnce({
        data: { portfolio: { _id: "pm-1" } },
      });
      axiosAuth.patch.mockResolvedValueOnce({ status: 200 });

      renderTemplateOptions({ refreshUser });

      await userEvent.click(screen.getByRole("button", { name: /product manager/i }));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/portfolios/view/pm-1/edit");
      });
      expect(logApiError).toHaveBeenCalledWith(
        expect.anything(),
        "Refresh user after portfolio template selection failed"
      );
    });

    test("shows creation overlay with role=status while handyman portfolio is created", async () => {
      let resolveCreate;
      portfolioApi.create.mockReturnValue(
        new Promise((resolve) => {
          resolveCreate = resolve;
        })
      );

      renderTemplateOptions();

      await userEvent.click(screen.getByRole("button", { name: /handyman/i }));

      const status = await screen.findByRole("status");
      expect(within(status).getByText(/creating your handyman portfolio/i)).toBeInTheDocument();

      resolveCreate({
        data: { portfolio: { _id: "hm-1" } },
      });
      axiosAuth.patch.mockResolvedValueOnce({ status: 200 });

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith("/portfolios/view/hm-1/edit");
      });
    });
  });
});