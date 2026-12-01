import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ConnectYourAiPage from "../ConnectYourAiPage";

const originalTools = process.env.VITE_MCP_SITE_TOOLS_ENABLED;

describe("ConnectYourAiPage", () => {
  afterEach(() => {
    if (originalTools === undefined) delete process.env.VITE_MCP_SITE_TOOLS_ENABLED;
    else process.env.VITE_MCP_SITE_TOOLS_ENABLED = originalTools;
  });

  test("always shows connect basics and MCP URL", () => {
    delete process.env.VITE_MCP_SITE_TOOLS_ENABLED;
    render(
      <MemoryRouter>
        <ConnectYourAiPage />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Connect your AI" })).toBeInTheDocument();
    expect(screen.getByText("MCP server URL")).toBeInTheDocument();
    expect(
      screen.getAllByText(/backend-production-6b312c6c\.up\.railway\.app\/api\/mcp/).length
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/OAuth/i).length).toBeGreaterThan(0);
    expect(screen.queryByTestId("mcp-site-tools-section")).not.toBeInTheDocument();
  });

  test("shows site tools section when VITE_MCP_SITE_TOOLS_ENABLED is true", () => {
    process.env.VITE_MCP_SITE_TOOLS_ENABLED = "true";
    render(
      <MemoryRouter>
        <ConnectYourAiPage />
      </MemoryRouter>
    );

    expect(screen.getByTestId("mcp-site-tools-section")).toBeInTheDocument();
    expect(screen.getByText(/list or revert versions/i)).toBeInTheDocument();
  });
});