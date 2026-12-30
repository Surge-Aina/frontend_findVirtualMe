import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ResumeUpload from "../ResumeUpload";
import { isResumeUploadAccessibilityEnabled } from "../resumeUploadAccessibilityFlag";

jest.mock("react-toastify", () => ({ toast: { info: jest.fn() } }));

jest.mock("../resumeUploadAccessibilityFlag", () => ({
  isResumeUploadAccessibilityEnabled: jest.fn(),
}));

jest.mock("@/shared/api/axiosAuth", () => ({
  __esModule: true,
  default: { post: jest.fn(() => Promise.resolve({ data: { _id: "p1" } })) },
}));

jest.mock("@/shared/utils/portfolioEditLogger", () => ({
  startTracking: jest.fn(),
  stopTracking: jest.fn(),
  logPortfolioAction: jest.fn(() => Promise.resolve()),
}));

jest.mock("@/features/onboarding/components/PortfolioTemplateOptions", () => () => null);

function pdfFile(sizeBytes, name = "resume.pdf", type = "application/pdf") {
  return new File([new Uint8Array(sizeBytes)], name, { type });
}

describe("resume upload accessibility", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem("email", "uploader@example.test");
  });

  it("labels the file input as Choose PDF File when flag on", () => {
    isResumeUploadAccessibilityEnabled.mockReturnValue(true);
    render(
      <MemoryRouter>
        <ResumeUpload />
      </MemoryRouter>
    );
    expect(screen.getByLabelText("Choose PDF File")).toBeInTheDocument();
    expect(screen.getByText("PDF, up to 5 MB")).toBeInTheDocument();
  });

  it("rejects non-PDF files with an alert", async () => {
    isResumeUploadAccessibilityEnabled.mockReturnValue(true);
    render(
      <MemoryRouter>
        <ResumeUpload />
      </MemoryRouter>
    );
    const input = screen.getByLabelText("Choose PDF File");
    const badFile = pdfFile(10, "notes.txt", "text/plain");
    fireEvent.change(input, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/Only PDF files are supported/i);
    });
  });
});