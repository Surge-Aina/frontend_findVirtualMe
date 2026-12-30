import React from "react";
import { render, screen } from "@testing-library/react";
import {
  PortfolioViewProvider,
  usePortfolioView,
} from "../PortfolioViewContext";
import { isPublicViewCurrentContentEnabled } from "@/shared/config/publicViewCurrentContent";

jest.mock("@/shared/config/publicViewCurrentContent", () => ({
  isPublicViewCurrentContentEnabled: jest.fn(),
}));

function Consumer() {
  const v = usePortfolioView();
  if (!v) return <div data-testid="null-view">null</div>;
  return (
    <div>
      <span data-testid="pid">{v.portfolioId}</span>
      <span data-testid="tpl">{v.template}</span>
      <span data-testid="owner">{v.ownerId}</span>
      <span data-testid="title">{v.title}</span>
      <span data-testid="social">{JSON.stringify(v.socialLinks)}</span>
      <span data-testid="summary">{JSON.stringify(v.summaryData)}</span>
      <span data-testid="services">{JSON.stringify(v.servicesItems)}</span>
    </div>
  );
}

describe("PortfolioViewContext", () => {
  beforeEach(() => {
    isPublicViewCurrentContentEnabled.mockReturnValue(false);
  });

  it("provides null when portfolio is missing", () => {
    render(
      <PortfolioViewProvider portfolio={null}>
        <Consumer />
      </PortfolioViewProvider>
    );
    expect(screen.getByTestId("null-view")).toBeInTheDocument();
  });

  it("derives summary and services from first matching sections", () => {
    const portfolio = {
      _id: "p1",
      template: "agent",
      owner: "u1",
      title: "My Site",
      socialLinks: { twitter: "https://x.com/a" },
      sections: [
        { type: "summary", order: 1, data: { headline: "H" } },
        { type: "services", order: 0, data: { items: [{ id: 1 }] } },
        { type: "summary", order: 2, data: { headline: "ignored" } },
      ],
    };

    render(
      <PortfolioViewProvider portfolio={portfolio}>
        <Consumer />
      </PortfolioViewProvider>
    );

    expect(screen.getByTestId("pid")).toHaveTextContent("p1");
    expect(screen.getByTestId("tpl")).toHaveTextContent("agent");
    expect(screen.getByTestId("owner")).toHaveTextContent("u1");
    expect(screen.getByTestId("title")).toHaveTextContent("My Site");
    expect(screen.getByTestId("social")).toHaveTextContent("twitter");
    expect(screen.getByTestId("summary")).toContainHTML("headline");
    expect(screen.getByTestId("services")).toContainHTML("1");
  });

  it("uses first visible section of each type when current-content flag is on", () => {
    isPublicViewCurrentContentEnabled.mockReturnValue(true);
    const portfolio = {
      _id: "p3",
      template: "agent",
      sections: [
        {
          type: "contact",
          order: 0,
          visible: false,
          data: { email: "hidden@example.test" },
        },
        {
          type: "contact",
          order: 1,
          data: { email: "visible@example.test" },
        },
        {
          type: "services",
          order: 0,
          visible: false,
          data: { items: [{ title: "Hidden svc" }] },
        },
        {
          type: "services",
          order: 2,
          data: { items: [{ title: "Visible svc" }] },
        },
        { type: "summary", order: 0, visible: false, data: { headline: "old" } },
        { type: "summary", order: 3, data: { headline: "shown" } },
      ],
    };

    function ContactConsumer() {
      const v = usePortfolioView();
      return (
        <span data-testid="contact-email">{v?.contactData?.email || ""}</span>
      );
    }

    render(
      <PortfolioViewProvider portfolio={portfolio}>
        <Consumer />
        <ContactConsumer />
      </PortfolioViewProvider>
    );

    expect(screen.getByTestId("summary")).toHaveTextContent("shown");
    expect(screen.getByTestId("services")).toHaveTextContent("Visible svc");
    expect(screen.getByTestId("contact-email")).toHaveTextContent(
      "visible@example.test"
    );
  });

  it("defaults socialLinks to empty object", () => {
    const portfolio = {
      _id: "p2",
      template: "handyman",
      sections: [],
    };
    render(
      <PortfolioViewProvider portfolio={portfolio}>
        <Consumer />
      </PortfolioViewProvider>
    );
    expect(screen.getByTestId("social")).toHaveTextContent("{}");
  });
});
