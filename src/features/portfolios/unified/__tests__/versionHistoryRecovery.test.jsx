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

jest.mock("@/shared/config/versionHistoryRecovery", () => ({
  isVersionHistoryRecoveryEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/config/legacyFormsVersionHistoryA11y", () => ({
  isLegacyFormsVersionHistoryA11yEnabled: jest.fn(() => false),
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
import { isVersionHistoryRecoveryEnabled } from "@/shared/config/versionHistoryRecovery";
import { isLegacyFormsVersionHistoryA11yEnabled } from "@/shared/config/legacyFormsVersionHistoryA11y";
import { toast } from "react-toastify";

const sampleVersions = [
  { versionNumber: 2, publishedAt: "2026-01-01T00:00:00Z", source: "owner" },
];

const draftPayload = {
  draft: { title: "Draft", sections: [], approvalState: "pending_owner", source: "owner" },
};

describe("version history recovery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn(() => true);
    isVersionHistoryRecoveryEnabled.mockReturnValue(false);
    portfolioApi.listVersions.mockResolvedValue({ data: { versions: sampleVersions } });
    portfolioApi.revertVersion.mockResolvedValue({ data: { ...draftPayload } });
  });

  it("does not show recovery UI when the feature flag is off", async () => {
    isVersionHistoryRecoveryEnabled.mockReturnValue(false);
    portfolioApi.revertVersion.mockResolvedValueOnce({
      data: { ...draftPayload, previousVersionNumber: 3 },
    });

    const user = userEvent.setup();
    render(
      <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
    );

    await screen.findByText(/v2/i);
    await user.click(screen.getByRole("button", { name: /restore to draft/i }));

    await waitFor(() => expect(portfolioApi.revertVersion).toHaveBeenCalled());
    expect(screen.queryByLabelText(/draft recovery/i)).not.toBeInTheDocument();
    expect(toast.info).not.toHaveBeenCalled();
  });

  describe("FEATURE_VERSION_HISTORY_RECOVERY_ENABLED", () => {
    beforeEach(() => {
      isVersionHistoryRecoveryEnabled.mockReturnValue(true);
    });

    it("shows recovery prompt when revert returns previousVersionNumber", async () => {
      portfolioApi.revertVersion.mockResolvedValueOnce({
        data: { ...draftPayload, previousVersionNumber: 3 },
      });

      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /restore to draft/i }));

      expect(await screen.findByRole("status", { name: /draft recovery/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /undo restore/i })).toBeInTheDocument();
      expect(screen.getByText(/version 3/i)).toBeInTheDocument();
      expect(toast.info).toHaveBeenCalledWith(expect.stringMatching(/version 3/i));
    });

    it("recovers previous draft when confirmed", async () => {
      portfolioApi.revertVersion
        .mockResolvedValueOnce({
          data: { ...draftPayload, previousVersionNumber: 3 },
        })
        .mockResolvedValueOnce({
          data: { ...draftPayload },
        });

      const user = userEvent.setup();
      const onDraftRestored = jest.fn();
      render(
        <PortfolioVersionHistoryPanel
          portfolioId="pid"
          draftsEnabled
          onDraftRestored={onDraftRestored}
        />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /restore to draft/i }));
      await user.click(await screen.findByRole("button", { name: /undo restore/i }));

      await waitFor(() => {
        expect(portfolioApi.revertVersion).toHaveBeenLastCalledWith("pid", 3);
      });
      expect(onDraftRestored).toHaveBeenCalledTimes(2);
      expect(toast.success).toHaveBeenCalledWith(expect.stringMatching(/recovered draft from version 3/i));
      expect(screen.queryByRole("status", { name: /draft recovery/i })).not.toBeInTheDocument();
    });

    it("dismisses recovery without calling revert again", async () => {
      portfolioApi.revertVersion.mockResolvedValueOnce({
        data: { ...draftPayload, previousVersionNumber: 3 },
      });

      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /restore to draft/i }));
      await user.click(screen.getByRole("button", { name: /^dismiss$/i }));

      expect(screen.queryByRole("status", { name: /draft recovery/i })).not.toBeInTheDocument();
      expect(portfolioApi.revertVersion).toHaveBeenCalledTimes(1);
    });

    it("sends only one revert when Restore to draft is double-clicked", async () => {
      let resolveRevert;
      portfolioApi.revertVersion.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRevert = () => resolve({ data: { ...draftPayload } });
          })
      );

      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      const restore = screen.getByRole("button", { name: /restore to draft/i });
      await user.click(restore);
      await user.click(restore);
      expect(portfolioApi.revertVersion).toHaveBeenCalledTimes(1);
      resolveRevert();
    });

    it("sends only one revert when Undo restore is double-clicked", async () => {
      let resolveRecover;
      portfolioApi.revertVersion
        .mockResolvedValueOnce({
          data: { ...draftPayload, previousVersionNumber: 3 },
        })
        .mockImplementationOnce(
          () =>
            new Promise((resolve) => {
              resolveRecover = () => resolve({ data: { ...draftPayload } });
            })
        );

      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /restore to draft/i }));
      const undo = await screen.findByRole("button", { name: /undo restore/i });
      await user.click(undo);
      await user.click(undo);
      expect(portfolioApi.revertVersion).toHaveBeenCalledTimes(2);
      resolveRecover();
      await waitFor(() => expect(portfolioApi.revertVersion).toHaveBeenCalledTimes(2));
    });

    it("includes Undo restore in the accessible name when version history a11y is on", async () => {
      isLegacyFormsVersionHistoryA11yEnabled.mockReturnValue(true);
      portfolioApi.revertVersion.mockResolvedValueOnce({
        data: { ...draftPayload, previousVersionNumber: 3 },
      });

      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /restore to draft/i }));
      expect(
        screen.getByRole("button", { name: "Undo restore, recover previous draft from version 3" })
      ).toBeInTheDocument();
    });

    it("does not show recovery UI when previousVersionNumber is omitted", async () => {
      const user = userEvent.setup();
      render(
        <PortfolioVersionHistoryPanel portfolioId="pid" draftsEnabled onDraftRestored={jest.fn()} />
      );

      await screen.findByText(/v2/i);
      await user.click(screen.getByRole("button", { name: /restore to draft/i }));

      await waitFor(() => expect(portfolioApi.revertVersion).toHaveBeenCalled());
      expect(screen.queryByRole("status", { name: /draft recovery/i })).not.toBeInTheDocument();
    });
  });
});