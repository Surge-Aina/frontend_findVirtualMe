import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
    <PortfolioEditorContext.Provider value={{ portfolioId }}>{ui}</PortfolioEditorContext.Provider>
  );
}

describe("image field edit recovery", () => {
  beforeEach(() => {
    axiosAuth.post.mockReset();
    global.fetch = jest.fn();
    isImageFieldEditRecoveryEnabled.mockReturnValue(false);
  });

  it("when recovery is off, matches main markup for controls and errors", () => {
    const { container } = renderWithId(
      <ImageFieldEditor label="Photo" value="" onChange={jest.fn()} />
    );
    const controls = container.querySelector(".flex.items-center.gap-2");
    expect(controls).toBeInTheDocument();
    expect(container.querySelector(".flex-wrap")).not.toBeInTheDocument();
  });

  it.each([
    ["unset", false],
    ["false", false],
    ["TRUE", false],
  ])("when recovery is %s, still calls onChange after unmount", async (_label, flagEnabled) => {
    isImageFieldEditRecoveryEnabled.mockReturnValue(flagEnabled);
    let resolvePut;
    const putPromise = new Promise((resolve) => {
      resolvePut = resolve;
    });
    axiosAuth.post.mockResolvedValue({
      data: { uploadUrl: "https://upload.example.test/put", publicUrl: "https://cdn.example.test/new.jpg" },
    });
    global.fetch.mockReturnValue(putPromise);

    const onChange = jest.fn();
    const { unmount } = renderWithId(<ImageFieldEditor label="Photo" value="" onChange={onChange} />);

    const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
    const fileInput = document.querySelector('input[type="file"]');
    await userEvent.upload(fileInput, file);
    await waitFor(() => expect(axiosAuth.post).toHaveBeenCalled());

    unmount();
    resolvePut({ ok: true });

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith("https://cdn.example.test/new.jpg")
    );
  });

  it("when recovery is off, hides broken preview with display none", () => {
    renderWithId(
      <ImageFieldEditor label="Photo" value="https://cdn.example.test/missing.jpg" onChange={jest.fn()} />
    );
    const img = document.querySelector("img");
    fireEvent.error(img);
    expect(img.style.display).toBe("none");
  });

  describe("when recovery is on", () => {
    beforeEach(() => {
      isImageFieldEditRecoveryEnabled.mockReturnValue(true);
    });

    it("associates the label with the URL input and exposes upload errors as alert", async () => {
      axiosAuth.post.mockRejectedValue(new Error("network down"));
      renderWithId(<ImageFieldEditor label="Photo" value="" onChange={jest.fn()} />);
      expect(screen.getByLabelText(/^photo$/i)).toBeInTheDocument();

      const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
      await userEvent.upload(document.querySelector('input[type="file"]'), file);

      expect(await screen.findByRole("alert")).toHaveTextContent(/network down/i);
    });

    it("records broken thumbnail URL without extra recovery chrome", () => {
      renderWithId(
        <ImageFieldEditor label="Photo" value="https://cdn.example.test/missing.jpg" onChange={jest.fn()} />
      );
      const img = document.querySelector("img");
      fireEvent.error(img);
      expect(screen.queryByText(/preview unavailable/i)).not.toBeInTheDocument();
      expect(document.querySelector("img")).toBeNull();
    });

    it("renders a fresh thumbnail after the URL changes", () => {
      const { rerender } = renderWithId(
        <ImageFieldEditor label="Photo" value="https://cdn.example.test/bad.jpg" onChange={jest.fn()} />
      );
      fireEvent.error(document.querySelector("img"));
      rerender(
        <PortfolioEditorContext.Provider value={{ portfolioId: "p1" }}>
          <ImageFieldEditor label="Photo" value="https://cdn.example.test/good.jpg" onChange={jest.fn()} />
        </PortfolioEditorContext.Provider>
      );
      expect(document.querySelector("img")).toHaveAttribute("src", "https://cdn.example.test/good.jpg");
    });

    it("rejects empty files before requesting an upload URL", async () => {
      renderWithId(<ImageFieldEditor label="Photo" value="" onChange={jest.fn()} />);
      const empty = new File([], "empty.png", { type: "image/png" });
      await userEvent.upload(document.querySelector('input[type="file"]'), empty);
      expect(await screen.findByRole("alert")).toHaveTextContent(/non-empty/i);
      expect(axiosAuth.post).not.toHaveBeenCalled();
    });

    it("keeps the current URL when the field changed during upload", async () => {
      let resolvePut;
      const putPromise = new Promise((resolve) => {
        resolvePut = resolve;
      });
      axiosAuth.post.mockResolvedValue({
        data: { uploadUrl: "https://upload.example.test/put", publicUrl: "https://cdn.example.test/new.jpg" },
      });
      global.fetch.mockReturnValue(putPromise);

      const onChange = jest.fn();
      const { rerender } = renderWithId(
        <ImageFieldEditor label="Photo" value="https://cdn.example.test/old.jpg" onChange={onChange} />
      );

      const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
      const fileInput = document.querySelector('input[type="file"]');
      await userEvent.upload(fileInput, file);

      await waitFor(() => expect(axiosAuth.post).toHaveBeenCalled());

      rerender(
        <PortfolioEditorContext.Provider value={{ portfolioId: "p1" }}>
          <ImageFieldEditor label="Photo" value="https://cdn.example.test/edited.jpg" onChange={onChange} />
        </PortfolioEditorContext.Provider>
      );

      resolvePut({ ok: true });
      await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/current url was kept/i));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("does not call onChange after unmount when upload completes", async () => {
      let resolvePut;
      const putPromise = new Promise((resolve) => {
        resolvePut = resolve;
      });
      axiosAuth.post.mockResolvedValue({
        data: { uploadUrl: "https://upload.example.test/put", publicUrl: "https://cdn.example.test/new.jpg" },
      });
      global.fetch.mockReturnValue(putPromise);

      const onChange = jest.fn();
      const { unmount } = renderWithId(<ImageFieldEditor label="Photo" value="" onChange={onChange} />);

      const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
      await userEvent.upload(document.querySelector('input[type="file"]'), file);
      await waitFor(() => expect(axiosAuth.post).toHaveBeenCalled());

      unmount();
      resolvePut({ ok: true });

      await new Promise((r) => setTimeout(r, 50));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("applies uploaded URL when the field did not change during upload", async () => {
      axiosAuth.post.mockResolvedValue({
        data: { uploadUrl: "https://upload.example.test/put", publicUrl: "https://cdn.example.test/new.jpg" },
      });
      global.fetch.mockResolvedValue({ ok: true });

      const onChange = jest.fn();
      renderWithId(<ImageFieldEditor label="Photo" value="" onChange={onChange} />);

      const file = new File([new Uint8Array(100)], "a.png", { type: "image/png" });
      await userEvent.upload(document.querySelector('input[type="file"]'), file);

      await waitFor(() => expect(onChange).toHaveBeenCalledWith("https://cdn.example.test/new.jpg"));
      expect(screen.getByRole("status")).toHaveTextContent(/image uploaded/i);
    });
  });
});