import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axiosAuth from "@/shared/api/axiosAuth";
import { PortfolioEditorContext } from "../context/PortfolioEditorContext";
import { ImageFieldEditor } from "../ImageFieldEditor";
import { isImageFieldEditRecoveryEnabled } from "../imageFieldEditRecoveryFlag";

jest.mock("@/shared/api/axiosAuth", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

jest.mock("../imageFieldEditRecoveryFlag", () => ({
  isImageFieldEditRecoveryEnabled: jest.fn(),
}));

function renderWithId(ui, portfolioId = "p1") {
  return render(
    <PortfolioEditorContext.Provider value={{ portfolioId }}>
      {ui}
    </PortfolioEditorContext.Provider>
  );
}

describe("image field edit recovery", () => {
  beforeEach(() => {
    axiosAuth.post.mockReset();
    global.fetch = jest.fn();
    isImageFieldEditRecoveryEnabled.mockReturnValue(false);
  });

  it("when recovery is off, hides broken preview without recovery copy", () => {
    renderWithId(
      <ImageFieldEditor
        label="Photo"
        value="https://cdn.example/missing.jpg"
        onChange={jest.fn()}
      />
    );
    const img = document.querySelector("img");
    fireEvent.error(img);
    expect(screen.queryByText(/preview unavailable/i)).not.toBeInTheDocument();
  });

  it("when recovery is on, shows preview recovery after load failure", () => {
    isImageFieldEditRecoveryEnabled.mockReturnValue(true);
    renderWithId(
      <ImageFieldEditor
        label="Photo"
        value="https://cdn.example/missing.jpg"
        onChange={jest.fn()}
      />
    );
    const img = document.querySelector("img");
    fireEvent.error(img);
    expect(screen.getByText(/preview unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^clear$/i })).toBeInTheDocument();
  });

  it("clear removes the URL when recovery is on", async () => {
    isImageFieldEditRecoveryEnabled.mockReturnValue(true);
    const onChange = jest.fn();
    renderWithId(
      <ImageFieldEditor
        label="Photo"
        value="https://cdn.example/missing.jpg"
        onChange={onChange}
      />
    );
    fireEvent.error(document.querySelector("img"));
    await userEvent.click(screen.getByRole("button", { name: /^clear$/i }));
    expect(onChange).toHaveBeenCalledWith("");
  });

  it("offers try upload again after a failed upload when recovery is on", async () => {
    isImageFieldEditRecoveryEnabled.mockReturnValue(true);
    axiosAuth.post.mockRejectedValue(new Error("network down"));
    renderWithId(
      <ImageFieldEditor label="Photo" value="" onChange={jest.fn()} />
    );

    const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
    const input = document.querySelector('input[type="file"]');
    await userEvent.upload(input, file);

    expect(await screen.findByText(/network down/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try upload again/i })).toBeInTheDocument();
  });
});