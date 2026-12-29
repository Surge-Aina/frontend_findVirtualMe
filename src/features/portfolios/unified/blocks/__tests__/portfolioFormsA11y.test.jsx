import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactBlock from "../ContactBlock";
import { PortfolioViewProvider } from "../../context/PortfolioViewContext";

jest.mock("@/shared/config/portfolioFormsA11y", () => ({
  isPortfolioFormsA11yEnabled: jest.fn(),
}));

jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

jest.mock("@/features/portfolios/_legacy/healthcare/hooks/useHealthcareBasePath", () => ({
  useHealthcareBasePath: () => ({ practiceId: "demo" }),
}));

jest.mock("@/features/portfolios/_legacy/healthcare/lib/api", () => ({
  api: {
    getDemoData: async () => ({
      gallery: {
        facilityImages: [{ url: "https://cdn.example.test/a.jpg", caption: "Lobby view" }],
        beforeAfterCases: [],
      },
    }),
  },
}));

jest.mock("@/features/portfolios/_legacy/healthcare/components/Navbar", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/features/portfolios/_legacy/healthcare/components/Footer", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/features/portfolios/_legacy/healthcare/components/ScrollToTop", () => ({
  __esModule: true,
  default: () => null,
}));

const Gallery = require("@/features/portfolios/_legacy/healthcare/pages/Gallery").default;

const { isPortfolioFormsA11yEnabled } = require("@/shared/config/portfolioFormsA11y");

const handymanPortfolio = {
  _id: "507f1f77bcf86cd799439011",
  template: "handyman",
  sections: [{ type: "services", order: 0, data: { items: [{ title: "Repair" }] } }],
};

function renderHandyman() {
  return render(
    <PortfolioViewProvider portfolio={handymanPortfolio}>
      <ContactBlock template="handyman" title="Contact" />
    </PortfolioViewProvider>
  );
}

function renderProjectManager() {
  return render(
    <PortfolioViewProvider portfolio={{ _id: "p2", template: "projectManager", sections: [] }}>
      <ContactBlock template="projectManager" email="owner@example.test" />
    </PortfolioViewProvider>
  );
}

describe("portfolio forms a11y", () => {
  afterEach(() => {
    isPortfolioFormsA11yEnabled.mockReset();
  });

  describe("flag OFF (DOM parity)", () => {
    beforeEach(() => {
      isPortfolioFormsA11yEnabled.mockReturnValue(false);
    });

    it("healthcare placeholders have no aria-label", () => {
      render(<ContactBlock template="healthcare" phone="555" />);
      const name = screen.getByPlaceholderText("Name");
      expect(name).not.toHaveAttribute("aria-label");
      expect(name).not.toHaveAttribute("id");
    });

    it("handyman form has no fieldset for services", () => {
      const { container } = renderHandyman();
      expect(container.querySelector("fieldset")).toBeNull();
    });

    it("project manager labels are not associated with inputs", () => {
      renderProjectManager();
      const label = screen.getByText("Name");
      expect(label).not.toHaveAttribute("for");
      expect(screen.getByPlaceholderText("Your name")).not.toHaveAttribute("id");
    });
  });

  describe("flag ON", () => {
    beforeEach(() => {
      isPortfolioFormsA11yEnabled.mockReturnValue(true);
    });

    it("gives healthcare placeholder inputs accessible names", () => {
      render(<ContactBlock template="healthcare" phone="555" />);
      expect(screen.getByPlaceholderText("Name")).toHaveAccessibleName("Name");
      expect(screen.getByPlaceholderText("Email")).toHaveAttribute("autoComplete", "email");
    });

    it("associates project manager labels and uses unique ids across two forms", () => {
      const { unmount } = renderProjectManager();
      const firstName = screen.getByPlaceholderText("Your name");
      const firstId = firstName.getAttribute("id");
      expect(firstId).toBeTruthy();
      expect(screen.getByText("Name")).toHaveAttribute("for", firstId);
      unmount();

      renderProjectManager();
      const secondId = screen.getByPlaceholderText("Your name").getAttribute("id");
      expect(secondId).toBeTruthy();
      expect(secondId).not.toBe(firstId);
    });

    it("opens healthcare gallery lightbox from keyboard", async () => {
      const user = userEvent.setup();
      render(<Gallery />);
      const opener = await screen.findByRole("button", { name: /open image: lobby view/i });
      opener.focus();
      await user.keyboard("{Enter}");
      const dialog = screen.getByRole("dialog", { name: /lobby view/i });
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(within(dialog).getByRole("button", { name: /close/i })).toBeInTheDocument();
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});