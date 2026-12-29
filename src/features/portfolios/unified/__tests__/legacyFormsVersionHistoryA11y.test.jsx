import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PortfolioVersionHistoryPanel } from "../PortfolioVersionHistoryPanel";

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

jest.mock("../versionDiffFlag", () => ({
  isVersionDiffEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/config/legacyFormsVersionHistoryA11y", () => ({
  isLegacyFormsVersionHistoryA11yEnabled: jest.fn(),
}));

jest.mock("@/shared/api/portfolioApi", () => ({
  portfolioApi: {
    listVersions: jest.fn(),
    getVersion: jest.fn(),
    getVersionDiff: jest.fn(),
    revertVersion: jest.fn(),
  },
  isVersionDiffDisabledError: jest.fn(() => false),
}));

import { portfolioApi } from "@/shared/api/portfolioApi";
import { isLegacyFormsVersionHistoryA11yEnabled } from "@/shared/config/legacyFormsVersionHistoryA11y";
import { toast } from "react-toastify";

const versions = [
  { versionNumber: 3, publishedAt: "2026-06-01T12:00:00Z", source: "owner" },
  { versionNumber: 2, publishedAt: "2026-05-01T12:00:00Z", source: "owner" },
  { versionNumber: 1, publishedAt: "2026-04-01T12:00:00Z", source: "owner" },
];

describe("legacy forms and version history a11y", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn(() => true);
    portfolioApi.listVersions.mockResolvedValue({ data: { versions } });
    portfolioApi.getVersion.mockResolvedValue({
      data: { version: { versionNumber: 2, snapshot: { title: "V2", sections: [] } } },
    });
    portfolioApi.revertVersion.mockResolvedValue({
      data: { draft: { title: "V2", sections: [] } },
    });
  });

  afterEach(() => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReset();
  });

  it("flag on: version actions include version numbers in accessible names", async () => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(true);
    render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );
    await screen.findByText(/v3/i);
    expect(screen.getByRole("button", { name: "Preview version 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Restore to draft, version 2" })).toBeInTheDocument();
  });

  it.each([
    ["flag off", false],
    ["flag on", true],
  ])("%s: enabling draftsEnabled after mount keeps hooks stable", async (_label, flagOn) => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(flagOn);
    const { rerender } = render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled={false} />
    );
    expect(screen.queryByText(/version history/i)).not.toBeInTheDocument();
    rerender(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );
    await screen.findByText(/version history/i);
    if (flagOn) {
      expect(screen.getByRole("button", { name: "Restore to draft, version 2" })).toBeInTheDocument();
    }
  });

  it("does not call revert when confirmation is cancelled", async () => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(false);
    window.confirm.mockReturnValueOnce(false);
    const user = userEvent.setup();
    render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );
    await screen.findByText(/v2/i);
    const restoreButtons = screen.getAllByRole("button", { name: /restore to draft/i });
    await user.click(restoreButtons[1]);
    expect(portfolioApi.revertVersion).not.toHaveBeenCalled();
  });

  it("calls revert once when confirmed", async () => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(false);
    const user = userEvent.setup();
    render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );
    await screen.findByText(/v2/i);
    const restoreButtons = screen.getAllByRole("button", { name: /restore to draft/i });
    await user.click(restoreButtons[1]);
    await waitFor(() => {
      expect(portfolioApi.revertVersion).toHaveBeenCalledTimes(1);
    });
  });

  it("flag on: preview region is labeled and focus returns to preview opener on close", async () => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );
    await screen.findByText(/v2/i);
    const opener = screen.getByRole("button", { name: "Preview version 2" });
    await user.click(opener);
    expect(await screen.findByRole("region", { name: "Preview of version 2" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^close$/i }));
    expect(opener).toHaveFocus();
  });

  it("shows error toast when restore fails and keeps list visible", async () => {
    isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(false);
    portfolioApi.revertVersion.mockRejectedValueOnce({
      response: { data: { error: "Synthetic failure" } },
    });
    const user = userEvent.setup();
    render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );
    await screen.findByText(/v2/i);
    const restoreButtons = screen.getAllByRole("button", { name: /restore to draft/i });
    await user.click(restoreButtons[1]);
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByText(/v2/i)).toBeInTheDocument();
  });
});