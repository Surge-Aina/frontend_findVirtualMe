import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactMeWidget from "../ContactMe/ContactMeWidget";

jest.mock("@/shared/config/portfolioWidgetsA11y", () => ({
  isPortfolioWidgetsA11yEnabled: jest.fn(),
}));

jest.mock("axios", () => ({
  post: jest.fn().mockResolvedValue({ data: {} }),
}));

const { isPortfolioWidgetsA11yEnabled } = require("@/shared/config/portfolioWidgetsA11y");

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