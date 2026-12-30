import { render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import SocialLinksBlock from "../SocialLinksBlock";
import { PortfolioViewProvider } from "../../context/PortfolioViewContext";
import { isPublicViewCurrentContentEnabled } from "@/shared/config/publicViewCurrentContent";

jest.mock("axios");
jest.mock("@/shared/config/publicViewCurrentContent", () => ({
  isPublicViewCurrentContentEnabled: jest.fn(),
}));

const portfolioWithLinks = {
  _id: "507f1f77bcf86cd799439011",
  template: "agent",
  socialLinks: {
    github: "https://github.com/current",
    website: "https://current.example.test",
  },
  sections: [],
};

const legacyOnlyPortfolio = {
  _id: "507f1f77bcf86cd799439022",
  template: "agent",
  socialLinks: {},
  sections: [],
};

function renderBlock(portfolio, data = {}) {
  return render(
    <PortfolioViewProvider portfolio={portfolio}>
      <SocialLinksBlock template="agent" {...data} />
    </PortfolioViewProvider>
  );
}

describe("SocialLinksBlock flag-off parity", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isPublicViewCurrentContentEnabled.mockReturnValue(false);
  });

  it("does not refetch legacy links when portfolio id changes with flag off", async () => {
    axios.get
      .mockResolvedValueOnce({
        data: { links: { github: "https://github.com/portfolio-a" } },
      })
      .mockResolvedValueOnce({
        data: { links: { github: "https://github.com/portfolio-b" } },
      });

    const portfolioA = {
      _id: "507f1f77bcf86cd7994390aa",
      template: "agent",
      socialLinks: {},
      sections: [],
    };
    const portfolioB = {
      _id: "507f1f77bcf86cd7994390bb",
      template: "agent",
      socialLinks: {},
      sections: [],
    };

    const { rerender } = render(
      <PortfolioViewProvider portfolio={portfolioA}>
        <SocialLinksBlock
          template="agent"
          platforms={{ github: true, twitter: false, linkedin: false, website: false }}
        />
      </PortfolioViewProvider>
    );

    await waitFor(() => {
      expect(screen.getByLabelText("GitHub")).toHaveAttribute(
        "href",
        "https://github.com/portfolio-a"
      );
    });
    expect(axios.get).toHaveBeenCalledTimes(1);

    rerender(
      <PortfolioViewProvider portfolio={portfolioB}>
        <SocialLinksBlock
          template="agent"
          platforms={{ github: true, twitter: false, linkedin: false, website: false }}
        />
      </PortfolioViewProvider>
    );

    expect(screen.queryByText("Loading links…")).not.toBeInTheDocument();
    expect(screen.getByLabelText("GitHub")).toHaveAttribute(
      "href",
      "https://github.com/portfolio-a"
    );
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});

describe("SocialLinksBlock public view current content", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isPublicViewCurrentContentEnabled.mockReturnValue(true);
  });

  it("prefers portfolio social links over legacy document", async () => {
    axios.get.mockResolvedValue({
      data: {
        links: { github: "https://github.com/legacy-old" },
      },
    });

    renderBlock(portfolioWithLinks, {
      platforms: { github: true, twitter: false, linkedin: false, website: false },
    });

    await waitFor(() => {
      expect(screen.getByLabelText("GitHub")).toHaveAttribute(
        "href",
        "https://github.com/current"
      );
    });
    expect(axios.get).not.toHaveBeenCalled();
  });

  it("falls back to legacy links when portfolio has no social values", async () => {
    axios.get.mockResolvedValue({
      data: {
        links: { github: "https://github.com/legacy-only" },
      },
    });

    renderBlock(legacyOnlyPortfolio, {
      platforms: { github: true, twitter: false, linkedin: false, website: false },
    });

    await waitFor(() => {
      expect(screen.getByLabelText("GitHub")).toHaveAttribute(
        "href",
        "https://github.com/legacy-only"
      );
    });
    expect(axios.get).toHaveBeenCalled();
  });

  it("does not render unsafe URLs", async () => {
    axios.get.mockResolvedValue({
      data: {
        links: { github: "javascript:alert(1)" },
      },
    });

    renderBlock(legacyOnlyPortfolio, {
      platforms: { github: true, twitter: false, linkedin: false, website: false },
    });

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalled();
    });
    expect(screen.queryByLabelText("GitHub")).not.toBeInTheDocument();
  });
});