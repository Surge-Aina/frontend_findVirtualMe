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
jest.mock("../components/GoalSelection", () => ({ __esModule: true, default: ({ onSelect }) => <button type="button" onClick={() => onSelect("get-hired")}>Pick goal</button> }));
jest.mock("../components/IndustrySelection", () => ({ __esModule: true, default: ({ onSelect }) => <button type="button" onClick={() => onSelect("design")}>Pick industry</button> }));
jest.mock("../components/ExperienceSelection", () => ({ __esModule: true, default: () => null }));
jest.mock("../components/SkillsSelection", () => ({ __esModule: true, default: ({ onComplete }) => <button type="button" onClick={() => onComplete(["figma"])}>Finish skills</button> }));
jest.mock("../components/OnboardingAccountStep", () => ({ __esModule: true, default: ({ onComplete }) => <button type="button" onClick={() => onComplete({ firstName: "Ada", lastName: "Lovelace", email: "ada@test.com", password: "Secret1!" })}>Finish account</button> }));
jest.mock("../components/OnboardingStickyActions", () => ({ __esModule: true, default: () => null }));
jest.mock("../components/OnboardingProfileSummary", () => ({ __esModule: true, default: () => null }));
jest.mock("axios");
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

const login = jest.fn().mockResolvedValue(undefined);
function renderFlow() {
  return render(<AuthContext.Provider value={{ login }}><MemoryRouter><OnboardingFlow /></MemoryRouter></AuthContext.Provider>);
}
async function walkToUserInfo() {
  await userEvent.click(screen.getByRole("button", { name: /finish account/i }));
  await userEvent.click(screen.getByRole("button", { name: /pick goal/i }));
  await userEvent.click(screen.getByRole("button", { name: /pick industry/i }));
  await userEvent.click(screen.getByRole("button", { name: /finish skills/i }));
}

describe("onboarding completion recovery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    isOnboardingCompletionRecoveryEnabled.mockReturnValue(false);
  });

  it("restores profile fields from saved progress when the flag is on", async () => {
    isOnboardingCompletionRecoveryEnabled.mockReturnValue(true);
    sessionStorage.setItem("onboardingCompletionRecovery", JSON.stringify({
      savedAt: Date.now(), currentStep: "userInfo",
      data: { goal: "get-hired", industry: "design", skills: ["figma"], account: { firstName: "Ada", lastName: "Lovelace", email: "ada@test.com" }, userInfo: { username: "adal", phone: "555-0100", location: "London" } },
    }));
    renderFlow();
    expect(await screen.findByDisplayValue("adal")).toBeInTheDocument();
    expect(screen.getByDisplayValue("555-0100")).toBeInTheDocument();
  });

  it("shows countdown redirect copy when signup fails with the flag off", async () => {
    axios.post.mockRejectedValue({ response: { data: { message: "Email taken" } } });
    renderFlow();
    await walkToUserInfo();
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "adal" } });
    fireEvent.submit(document.getElementById("onboarding-user-form"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/email taken/i);
    expect(screen.getByText(/redirecting in/i)).toBeInTheDocument();
  });

  it("offers retry instead of countdown when signup fails with the flag on", async () => {
    isOnboardingCompletionRecoveryEnabled.mockReturnValue(true);
    axios.post.mockRejectedValueOnce({ response: { data: { message: "Server busy" } } }).mockResolvedValueOnce({ data: { user: { email: "ada@test.com" } } });
    renderFlow();
    await walkToUserInfo();
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "adal" } });
    fireEvent.submit(document.getElementById("onboarding-user-form"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/server busy/i);
    expect(screen.queryByText(/redirecting in/i)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(login).toHaveBeenCalledWith("ada@test.com", "Secret1!"));
  });
});
