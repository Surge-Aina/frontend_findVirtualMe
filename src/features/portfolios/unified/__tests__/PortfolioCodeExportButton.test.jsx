import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PortfolioCodeExportButton from "../PortfolioCodeExportButton";

const mockDownloadSiteCodeExport = jest.fn();

jest.mock("@/shared/api/portfolioApi", () => ({
  CODE_EXPORT_DISABLED_MESSAGE: "Code export is not enabled on the server.",
  downloadSiteCodeExport: (...args) => mockDownloadSiteCodeExport(...args),
  isCodeExportDisabledError: (err) => err?.code === "FEATURE_CODE_EXPORT_DISABLED",
}));

jest.mock("../codeExportFlag", () => ({
  isCodeExportEnabled: jest.fn(),
}));

import { isCodeExportEnabled } from "../codeExportFlag";

describe("PortfolioCodeExportButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isCodeExportEnabled.mockReturnValue(false);
  });

  it("renders nothing when the flag is off", () => {
    const { container } = render(
      <PortfolioCodeExportButton portfolioId="507f1f77bcf86cd799439011" />
    );
    expect(container.firstChild).toBeNull();
    expect(mockDownloadSiteCodeExport).not.toHaveBeenCalled();
  });

  it("downloads ZIP when enabled and shows server-disabled message on 404", async () => {
    isCodeExportEnabled.mockReturnValue(true);
    mockDownloadSiteCodeExport.mockResolvedValueOnce({ filename: "demo-site.zip" });

    const user = userEvent.setup();
    render(
      <PortfolioCodeExportButton
        portfolioId="507f1f77bcf86cd799439011"
        exportSource="published"
      />
    );

    await user.click(screen.getByRole("button", { name: /download site code/i }));
    await waitFor(() =>
      expect(mockDownloadSiteCodeExport).toHaveBeenCalledWith("507f1f77bcf86cd799439011", {
        source: "published",
      })
    );

    mockDownloadSiteCodeExport.mockRejectedValueOnce({
      code: "FEATURE_CODE_EXPORT_DISABLED",
      message: "Code export is not enabled on the server.",
    });

    await user.click(screen.getByRole("button", { name: /download site code/i }));
    expect(await screen.findByText("Code export is not enabled on the server.")).toBeInTheDocument();
  });
});