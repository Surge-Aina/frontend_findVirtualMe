import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QRDisplay from "../QRDisplay";

jest.mock("qrcode.react", () => ({
  QRCodeCanvas: ({ onClick, value }) => (
    <button type="button" data-testid="qr-canvas" data-value={value} onClick={onClick}>
      QR
    </button>
  ),
}));

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn() },
}));

jest.mock("@/shared/config/safeWindowOpen", () => ({
  isSafeWindowOpenEnabled: jest.fn(),
}));

const { isSafeWindowOpenEnabled } = require("@/shared/config/safeWindowOpen");
const { toast } = require("react-toastify");

describe("QRDisplay safe window.open", () => {
  let openSpy;

  beforeEach(() => {
    openSpy = jest.spyOn(window, "open").mockImplementation(() => null);
    isSafeWindowOpenEnabled.mockReset();
    toast.error.mockReset();
  });

  afterEach(() => {
    openSpy.mockRestore();
  });

  it("flag OFF opens raw URL without noopener (legacy)", async () => {
    isSafeWindowOpenEnabled.mockReturnValue(false);
    const user = userEvent.setup();
    render(
      <QRDisplay
        qrObject={{
          title: "Demo",
          url: "https://hooks.example.test/landing",
          size: 128,
        }}
      />
    );
    await user.click(screen.getByTestId("qr-canvas"));
    expect(openSpy).toHaveBeenCalledWith("https://hooks.example.test/landing", "_blank");
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("flag ON opens sanitized https with noopener,noreferrer", async () => {
    isSafeWindowOpenEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    render(
      <QRDisplay
        qrObject={{
          title: "Demo",
          url: "https://hooks.example.test/landing",
          size: 128,
        }}
      />
    );
    await user.click(screen.getByTestId("qr-canvas"));
    expect(openSpy).toHaveBeenCalledWith(
      "https://hooks.example.test/landing",
      "_blank",
      "noopener,noreferrer"
    );
  });

  it("flag ON shows toast when URL is unsafe", async () => {
    isSafeWindowOpenEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    render(
      <QRDisplay
        qrObject={{
          title: "Demo",
          url: "javascript:alert(1)",
          size: 128,
        }}
      />
    );
    await user.click(screen.getByTestId("qr-canvas"));
    expect(openSpy).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("No URL found for this QR code");
  });
});