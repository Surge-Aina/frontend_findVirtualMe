import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import OnboardingFlow from "../components/OnboardingFlow";
import { AuthContext } from "@/shared/context/AuthContext";
import { isOnboardingCompletionRecoveryEnabled } from "@/shared/config/onboardingCompletionRecovery";
import axios from "axios";

jest.mock("@/shared/config/onboardingCompletionRecovery", () => ({
  isOnboardingCompletionRecoveryEnabled: jest.fn(() => false),
}));

jest.mock("../components/ProgressBar", () => ({ __esModule: true, default: () => <div data-testid="progress-bar" /> }));
jest.mock("../components/GoalSelection", () => ({
  __esModule: true,
  default: ({ onSelect }) => (
    <button type="button" onClick={() => onSelect("get-hired")}>
      Pick goal
    </button>
  ),
}));
jest.mock("../components/IndustrySelection", () => ({
  __esModule: true,
  default: ({ onSelect }) => (
    <button type="button" onClick={() => onSelect("design")}>
      Pick industry
    </button>
  ),
}));
jest.mock("../components/ExperienceSelection", () => ({ __esModule: true, default: () => null }));
jest.mock("../components/SkillsSelection", () => ({
  __esModule: true,
  default: ({ onComplete }) => (
    <button type="button" onClick={() => onComplete(["figma"])}>
      Finish skills
    </button>
  ),
}));
jest.mock("../components/OnboardingAccountStep", () => ({
  __esModule: true,
  default: ({ onComplete }) => (
    <button
      type="button"
      onClick={() =>
        onComplete({
          firstName: "Ada",
          lastName: "Lovelace",
          email: "ada.lovelace@example.test",
          password: "Secret1!",
        })
      }
    >
      Finish account
    </button>
  ),
}));
jest.mock("../components/OnboardingStickyActions", () => ({ __esModule: true, default: () => null }));
jest.mock("../components/OnboardingProfileSummary", () => ({ __esModule: true, default: () => null }));
jest.mock("axios");
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const login = jest.fn().mockResolvedValue(undefined);

function renderFlow() {
  return render(
    <AuthContext.Provider value={{ login }}>
      <MemoryRouter>
        <OnboardingFlow />
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

async function walkToUserInfo() {
  await userEvent.click(screen.getByRole("button", { name: /finish account/i }));
  await userEvent.click(screen.getByRole("button", { name: /pick goal/i }));
  await userEvent.click(screen.getByRole("button", { name: /pick industry/i }));
  await userEvent.click(screen.getByRole("button", { name: /finish skills/i }));
}

async function submitProfile(username = "adal") {
  fireEvent.change(screen.getByLabelText(/username/i), { target: { value: username } });
  fireEvent.submit(document.getElementById("onboarding-user-form"));
}

describe("onboarding completion recovery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isOnboardingCompletionRecoveryEnabled.mockReturnValue(false);
  });

  describe("flag on", () => {
    beforeEach(() => {
      isOnboardingCompletionRecoveryEnabled.mockReturnValue(true);
    });

    it("shows pending status without dashboard button while signup runs", async () => {
      let resolvePost;
      axios.post.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolvePost = () => resolve({ data: { user: { email: "ada.lovelace@example.test" } } });
          })
      );
      renderFlow();
      await walkToUserInfo();
      await submitProfile();
      expect(await screen.findByRole("status")).toHaveTextContent(/setting up your profile/i);
      expect(screen.queryByRole("button", { name: /go to dashboard/i })).not.toBeInTheDocument();
      resolvePost();
      await waitFor(() => expect(login).toHaveBeenCalled());
    });

    it("omits account from signup payload and navigates after login", async () => {
      axios.post.mockResolvedValue({ data: { user: { email: "ada.lovelace@example.test" } } });
      renderFlow();
      await walkToUserInfo();
      await submitProfile();
      await waitFor(() => expect(axios.post).toHaveBeenCalled());
      const body = axios.post.mock.calls[0][1].data;
      expect(body.account).toBeUndefined();
      expect(body.userInfo).toBeTruthy();
      await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/dashboard"));
    });

    it("shows duplicate message and sign-in link without auto redirect", async () => {
      axios.post.mockRejectedValue({ response: { status: 409, data: { message: "Conflict" } } });
      renderFlow();
      await walkToUserInfo();
      await submitProfile();
      expect(await screen.findByRole("alert")).toHaveTextContent(/email or username already exists/i);
      expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/login");
      expect(screen.queryByText(/redirecting in/i)).not.toBeInTheDocument();
    });

    it("returns to prefilled profile via Back to profile", async () => {
      axios.post.mockRejectedValue({ response: { data: { message: "fail" } } });
      renderFlow();
      await walkToUserInfo();
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "saved-user" } });
      fireEvent.submit(document.getElementById("onboarding-user-form"));
      await screen.findByRole("alert");
      await userEvent.click(screen.getByRole("button", { name: /back to profile/i }));
      expect(await screen.findByDisplayValue("saved-user")).toBeInTheDocument();
    });

    it("shows sign-in path when account creation succeeds but login fails", async () => {
      axios.post.mockResolvedValue({ data: { user: { email: "ada.lovelace@example.test" } } });
      login.mockRejectedValueOnce(new Error("sign-in failed"));
      renderFlow();
      await walkToUserInfo();
      await submitProfile();
      expect(await screen.findByText(/account was created/i)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/login");
      expect(axios.post).toHaveBeenCalledTimes(1);
    });
  });

  it("parity flag off uses main error screen without role alert", async () => {
    isOnboardingCompletionRecoveryEnabled.mockReturnValue(false);
      axios.post.mockRejectedValue({ response: { data: { message: "Email taken" } } });
      renderFlow();
      await walkToUserInfo();
      await submitProfile();
      expect(await screen.findByText(/error setting up profile/i)).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByText(/redirecting in/i)).toBeInTheDocument();
  });
});