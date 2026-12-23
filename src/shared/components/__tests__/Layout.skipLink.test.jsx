import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Layout from "@/shared/components/Layout";

jest.mock("@/shared/components/Navbar", () => () => <div data-testid="navbar">Navbar</div>);
jest.mock("@/shared/components/MaintenanceBanner", () => () => null);

jest.mock("@/shared/config/skipLinkFlag", () => ({
  isSkipLinkEnabled: jest.fn(),
}));

const { isSkipLinkEnabled } = require("@/shared/config/skipLinkFlag");

const envSnapshot = process.env.VITE_SKIP_LINK_ENABLED;

function renderLayout(path = "/dashboard") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Layout>
        <div>Child content</div>
      </Layout>
    </MemoryRouter>
  );
}

describe("Layout skip link", () => {
  afterEach(() => {
    if (envSnapshot === undefined) delete process.env.VITE_SKIP_LINK_ENABLED;
    else process.env.VITE_SKIP_LINK_ENABLED = envSnapshot;
    isSkipLinkEnabled.mockReset();
  });

  it("flag OFF matches legacy main markup (no skip link, no main id/tabIndex)", () => {
    isSkipLinkEnabled.mockReturnValue(false);
    const { container } = renderLayout();

    expect(screen.queryByRole("link", { name: /skip to content/i })).not.toBeInTheDocument();
    const main = container.querySelector("main");
    expect(main).not.toHaveAttribute("id");
    expect(main).not.toHaveAttribute("tabindex");
    expect(main.className).toBe("min-h-screen w-full bg-white dark:bg-neutral-950 pt-20");
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  it("flag ON renders accessible skip link before navbar", () => {
    isSkipLinkEnabled.mockReturnValue(true);
    const { container } = renderLayout();

    const skip = screen.getByRole("link", { name: /skip to content/i });
    expect(skip).toHaveAttribute("href", "#main-content");
    expect(skip.className).toContain("sr-only");
    expect(skip.className).toContain("focus:not-sr-only");

    const navbar = screen.getByTestId("navbar");
    expect(skip.compareDocumentPosition(navbar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const main = container.querySelector("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(main.className).toContain("focus:outline-none");
  });
});