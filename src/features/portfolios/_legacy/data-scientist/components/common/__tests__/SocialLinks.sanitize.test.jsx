import { render, screen } from "@testing-library/react";
import SocialLinks from "../SocialLinks";

jest.mock("@/shared/config/sanitizeLegacyPortfolioLinks", () => ({
  isSanitizeLegacyPortfolioLinksEnabled: jest.fn(),
}));

jest.mock("../../../context/PortfolioContext", () => ({
  usePortfolio: jest.fn(),
}));

const { isSanitizeLegacyPortfolioLinksEnabled } = require("@/shared/config/sanitizeLegacyPortfolioLinks");
const { usePortfolio } = require("../../../context/PortfolioContext");

describe("SocialLinks legacy link sanitization", () => {
  beforeEach(() => {
    usePortfolio.mockReturnValue({
      loading: false,
      portfolio: {
        contact: [
          {
            content: {
              email: "user@example.test",
              github: "github.com/user",
              linkedin: "https://linkedin.com/in/user",
            },
          },
        ],
      },
    });
  });

  it("keeps raw href attributes when the flag is off", () => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(false);
    render(<SocialLinks />);
    const github = screen.getByTitle("View GitHub Profile");
    expect(github).toHaveAttribute("href", "github.com/user");
    expect(screen.getByTitle("Send Email")).toHaveAttribute(
      "href",
      "mailto:user@example.test"
    );
  });

  it("normalizes bare domains and drops unsafe links when the flag is on", () => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(true);
    usePortfolio.mockReturnValue({
      loading: false,
      portfolio: {
        contact: [
          {
            content: {
              email: "user@example.test",
              github: "javascript:alert(1)",
              linkedin: "https://linkedin.com/in/user",
            },
          },
        ],
      },
    });
    render(<SocialLinks />);
    expect(screen.queryByTitle("View GitHub Profile")).not.toBeInTheDocument();
    expect(screen.getByTitle("View LinkedIn Profile")).toHaveAttribute(
      "href",
      "https://linkedin.com/in/user"
    );
    expect(screen.getByTitle("Send Email")).toHaveAttribute(
      "href",
      "mailto:user@example.test"
    );
  });

  it("normalizes bare github domain when the flag is on", () => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(true);
    render(<SocialLinks />);
    expect(screen.getByTitle("View GitHub Profile")).toHaveAttribute(
      "href",
      "https://github.com/user"
    );
  });
});