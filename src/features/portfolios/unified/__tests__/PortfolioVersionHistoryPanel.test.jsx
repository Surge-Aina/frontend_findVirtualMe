import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PortfolioVersionHistoryPanel } from "../PortfolioVersionHistoryPanel";

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

jest.mock("../versionDiffFlag", () => ({
  isVersionDiffEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/api/portfolioApi", () => ({
  portfolioApi: {
    listVersions: jest.fn(),
    getVersion: jest.fn(),
    getVersionDiff: jest.fn(),
    revertVersion: jest.fn(),
  },
  isVersionDiffDisabledError: jest.fn(
    (err) => err?.response?.status === 404 && err?.response?.data?.code === "FEATURE_VERSION_DIFF_DISABLED"
  ),
}));

import { portfolioApi, isVersionDiffDisabledError } from "@/shared/api/portfolioApi";
import { isVersionDiffEnabled } from "../versionDiffFlag";
import { toast } from "react-toastify";

const sampleVersions = [
  { versionNumber: 2, publishedAt: "2026-01-01T00:00:00Z", source: "owner" },
];

describe("PortfolioVersionHistoryPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn(() => true);
    isVersionDiffEnabled.mockReturnValue(false);
    portfolioApi.listVersions.mockResolvedValue({
      data: { versions: sampleVersions },
    });
    portfolioApi.revertVersion.mockResolvedValue({
      data: {
        draft: { title: "Reverted", sections: [], approvalState: "pending_owner", source: "owner" },
      },
    });
    portfolioApi.getVersionDiff.mockResolvedValue({
      data: {
        diff: {
          summary: { added: 0, removed: 0, moved: 0, changed: 1 },
          changes: [
            {
              kind: "changed",
              sectionType: null,
              sectionId: null,
              path: "settings.title",
              before: "Old",
              after: "New",
            },
          ],
        },
      },
    });
  });

  it("reverts a version into the draft when confirmed", async () => {
    const user = userEvent.setup();
    const onDraftRestored = jest.fn();

    render(
      <PortfolioVersionHistoryPanel
        portfolioId="example-id"
        draftsEnabled
        onDraftRestored={onDraftRestored}
      />
    );

    await screen.findByText(/v2/i);
    await user.click(screen.getByRole("button", { name: /restore to draft/i }));

    await waitFor(() => {
      expect(portfolioApi.revertVersion).toHaveBeenCalledWith("example-id", 2);
    });
    expect(onDraftRestored).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalled();
  });

  describe("VITE_VERSION_DIFF_ENABLED off", () => {
    it("does not render compare UI or call diff API", async () => {
      render(
        <PortfolioVersionHistoryPanel portfolioId="example-id" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      expect(screen.queryByRole("button", { name: /^compare$/i })).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/version diff/i)).not.toBeInTheDocument();
      expect(portfolioApi.getVersionDiff).not.toHaveBeenCalled();
    });
  });

  describe("VITE_VERSION_DIFF_ENABLED on", () => {
    beforeEach(() => {
      isVersionDiffEnabled.mockReturnValue(true);
    });

    it("loads and renders diff summary and field changes", async () => {
      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="example-id" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /^compare$/i }));

      await waitFor(() => {
        expect(portfolioApi.getVersionDiff).toHaveBeenCalledWith("example-id", 2, { against: "draft" });
      });

      expect(await screen.findByLabelText(/version diff/i)).toBeInTheDocument();
      expect(screen.getByText(/compare version 2/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/diff summary/i)).toBeInTheDocument();
      expect(screen.getByText(/settings\.title/)).toBeInTheDocument();
      expect(screen.getByText(/Before:/)).toBeInTheDocument();
      expect(screen.getByText("Old")).toBeInTheDocument();
      expect(screen.getByText("New")).toBeInTheDocument();
    });

    it("shows empty state when diff has no changes", async () => {
      portfolioApi.getVersionDiff.mockResolvedValueOnce({
        data: { diff: { summary: { added: 0, removed: 0, moved: 0, changed: 0 }, changes: [] } },
      });
      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="example-id" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /^compare$/i }));

      expect(
        await screen.findByText(/no differences from the selected comparison/i)
      ).toBeInTheDocument();
    });

    it("shows server disabled message on FEATURE_VERSION_DIFF_DISABLED", async () => {
      portfolioApi.getVersionDiff.mockRejectedValueOnce({
        response: { status: 404, data: { code: "FEATURE_VERSION_DIFF_DISABLED", error: "off" } },
      });
      isVersionDiffDisabledError.mockReturnValueOnce(true);

      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="example-id" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /^compare$/i }));

      expect(
        await screen.findByText(/version diff is not enabled on the server/i)
      ).toBeInTheDocument();
    });
  });
});