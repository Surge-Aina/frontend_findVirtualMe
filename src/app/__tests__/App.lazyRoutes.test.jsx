import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

jest.mock("@/features/landing/About", () => function MockAbout() {
  return <div data-testid="landing-about">Landing</div>;
});
jest.mock("@/shared/components/Layout", () => function MockLayout({ children }) {
  return <div data-testid="layout">{children}</div>;
});
jest.mock("@/shared/components/Footer", () => function MockFooter() {
  return null;
});
jest.mock("@/shared/components/CookieConsent", () => function MockCookieConsent() {
  return null;
});
jest.mock("@/shared/components/CookieSettings", () => function MockCookieSettings() {
  return null;
});
jest.mock("@/shared/components/TelemetryVisit", () => function MockTelemetryVisit() {
  return null;
});
jest.mock("@/shared/components/FloatingHelpButton", () => function MockFloatingHelpButton() {
  return null;
});
jest.mock("@/features/business-admin/BusinessAdminRoutes.jsx", () => ({
  BusinessAdminAppRoutes: () => null,
}));

jest.mock("@/app/lazyPages", () => {
  const React = require("react");
  const { Outlet } = require("react-router-dom");
  const stub =
    (testId) =>
    function LazyStub() {
      return React.createElement("div", { "data-testid": testId });
    };
  return {
    DeveloperPortalLayout: function DeveloperPortalLayout() {
      return React.createElement(
        "div",
        { "data-testid": "dev-portal-layout" },
        React.createElement(Outlet)
      );
    },
    ApiReferencePage: stub("api-reference-page"),
    GettingStartedPage: stub("getting-started"),
    AuthDocsPage: stub("auth-docs"),
    McpDocsPage: stub("mcp-docs"),
    OAuthDocsPage: stub("oauth-docs"),
    WebhookDocsPage: stub("webhook-docs"),
    ConnectYourAiPage: stub("connect-ai"),
    Dashboard: stub("dashboard"),
    WidgetOverlay: stub("widget-overlay"),
    PortfolioRenderer: stub("portfolio-renderer"),
    PortfolioEditor: stub("portfolio-editor"),
    AdminRoute: ({ children }) => React.createElement("div", null, children),
  };
});

import App from "@/App";

describe("App lazy routes", () => {
  it("renders developers API reference inside Suspense", async () => {
    render(
      <MemoryRouter initialEntries={["/developers/docs"]}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId("api-reference-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("dev-portal-layout")).toBeInTheDocument();
  });

  it("keeps landing route eager without lazy stub", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.queryByTestId("api-reference-page")).not.toBeInTheDocument();
    expect(screen.getByTestId("landing-about")).toBeInTheDocument();
    expect(screen.getByTestId("layout")).toBeInTheDocument();
  });
});