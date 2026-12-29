import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactMeWidget from "../ContactMe/ContactMeWidget";
import QRCodeWidget from "../QRCode/QRCodeWidget";

jest.mock("@/shared/config/portfolioWidgetsA11y", () => ({
  isPortfolioWidgetsA11yEnabled: jest.fn(),
}));

jest.mock("axios", () => ({
  post: jest.fn().mockResolvedValue({ data: {} }),
  get: jest.fn().mockResolvedValue({ data: [] }),
}));

jest.mock("@/shared/api/axiosAuth", () => ({
  get: jest.fn().mockResolvedValue({ data: [] }),
  delete: jest.fn(),
  patch: jest.fn(),
}));

jest.mock("@/shared/context/AuthContext", () => {
  const React = require("react");
  return {
    AuthContext: React.createContext({ user: null, loading: false }),
  };
});

const { isPortfolioWidgetsA11yEnabled } = require("@/shared/config/portfolioWidgetsA11y");

function renderQrWidget(flagOn, rerenderProps = {}) {
  const baseProps = {
    portfolioId: "p1",
    portfolioType: "handyman",
    checkIfCreator: () => true,
    selectedWidget: null,
    setSelectedWidget: () => {},
    selectedForm: "qr",
    setSelectedForm: () => {},
    ...rerenderProps,
  };
  return render(<QRCodeWidget {...baseProps} />);
}

describe("portfolio widgets a11y", () => {
  afterEach(() => {
    isPortfolioWidgetsA11yEnabled.mockReset();
  });

  it("flag off: contact form labels are not wired with htmlFor", () => {
    isPortfolioWidgetsA11yEnabled.mockReturnValue(false);
    render(
      <ContactMeWidget
        portfolioId="p1"
        portfolioType="handyman"
        ownerEmail="owner@example.test"
        ownerName="Owner"
        selectedForm="contact"
        setSelectedForm={() => {}}
      />
    );
    const nameLabel = screen.getByText("Name");
    expect(nameLabel).not.toHaveAttribute("for");
  });

  it.each([
    ["flag off", false],
    ["flag on", true],
  ])("%s: QR form title input survives parent rerender", async (_label, flagOn) => {
    isPortfolioWidgetsA11yEnabled.mockReturnValue(flagOn);
    const user = userEvent.setup();
    const { rerender } = renderQrWidget(flagOn);
    const titleInput = document.querySelector('input[name="title"]');
    expect(titleInput).toBeTruthy();
    await user.type(titleInput, "Keep me");
    expect(titleInput).toHaveValue("Keep me");

    rerender(
      <QRCodeWidget
        portfolioId="p1"
        portfolioType="handyman"
        checkIfCreator={() => true}
        selectedWidget={{ _id: "qr-1", title: "Other" }}
        setSelectedWidget={() => {}}
        selectedForm="qr"
        setSelectedForm={() => {}}
      />
    );

    expect(document.querySelector('input[name="title"]')).toHaveValue("Keep me");
  });

  it("flag on: contact fields are label-associated and dialog closes on Escape", async () => {
    isPortfolioWidgetsA11yEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    const setSelectedForm = jest.fn();
    render(
      <ContactMeWidget
        portfolioId="p1"
        portfolioType="handyman"
        ownerEmail="owner@example.test"
        ownerName="Owner"
        selectedForm="contact"
        setSelectedForm={setSelectedForm}
      />
    );
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "email");
    await user.keyboard("{Escape}");
    expect(setSelectedForm).toHaveBeenCalledWith(null);
  });
});