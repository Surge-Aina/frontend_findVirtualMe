import React from "react";
import { render, screen } from "@testing-library/react";
import MonacoEditorAdapter from "../MonacoEditorAdapter.lazy.jsx";

jest.mock("@monaco-editor/react", () => ({
  __esModule: true,
  default: () => <div data-testid="monaco-loaded">Editor</div>,
}));

describe("MonacoEditorAdapter.lazy", () => {
  it("exposes the loading fallback as a status region", async () => {
    render(<MonacoEditorAdapter height={120} value="{}" />);
    expect(await screen.findByRole("status")).toHaveTextContent(/loading editor/i);
    expect(await screen.findByTestId("monaco-loaded")).toBeInTheDocument();
  });
});