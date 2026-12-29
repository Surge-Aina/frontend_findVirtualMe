import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GalleryBlock from "../GalleryBlock";
import BlogBlock from "../BlogBlock";

jest.mock("../../BlockImage", () => ({
  __esModule: true,
  BlockImage: (props) => <img data-testid="block-image" src={props.src} alt={props.alt || ""} />,
}));

jest.mock("@/shared/config/portfolioDialogsA11y", () => ({
  isPortfolioDialogsA11yEnabled: jest.fn(),
}));

const { isPortfolioDialogsA11yEnabled } = require("@/shared/config/portfolioDialogsA11y");

const galleryImages = [
  { url: "https://cdn.example.test/facility-a.jpg", caption: "Lobby view" },
  { url: "https://cdn.example.test/facility-b.jpg", caption: "" },
];

const blogPosts = [
  {
    id: "post-1",
    title: "Synthetic blog post",
    excerpt: "Short excerpt for testing.",
    content: "Full post body for dialog testing.",
    category: "News",
  },
];

describe("portfolio dialog accessibility", () => {
  afterEach(() => {
    isPortfolioDialogsA11yEnabled.mockReset();
  });

  describe("flag OFF (main DOM parity)", () => {
    beforeEach(() => {
      isPortfolioDialogsA11yEnabled.mockReturnValue(false);
    });

    it("gallery tiles have no button role or tabIndex", () => {
      const { container } = render(
        <GalleryBlock template="healthcare" facilityImages={galleryImages} beforeAfterCases={[]} />
      );
      const tiles = container.querySelectorAll(".cursor-pointer");
      expect(tiles.length).toBeGreaterThan(0);
      tiles.forEach((tile) => {
        expect(tile).not.toHaveAttribute("role", "button");
        expect(tile).not.toHaveAttribute("tabindex");
      });
    });

    it("blog overlay keeps legacy dialog markup without dialog ref behavior", async () => {
      const user = userEvent.setup();
      render(<BlogBlock template="default" posts={blogPosts} readMoreText="Read more" />);
      const trigger = screen.getByRole("button", { name: /read more/i });
      await user.click(trigger);
      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveAttribute("aria-labelledby", "blog-post-title");
      expect(within(dialog).getByRole("button", { name: /close/i })).toBeInTheDocument();
    });
  });

  describe("flag ON", () => {
    beforeEach(() => {
      isPortfolioDialogsA11yEnabled.mockReturnValue(true);
    });

    it("opens gallery lightbox from keyboard and closes on Escape", async () => {
      const user = userEvent.setup();
      render(
        <GalleryBlock template="healthcare" facilityImages={galleryImages} beforeAfterCases={[]} />
      );
      const opener = screen.getByRole("button", { name: /open image: lobby view/i });
      opener.focus();
      expect(opener).toHaveFocus();
      await user.keyboard("{Enter}");
      const dialog = screen.getByRole("dialog", { name: /lobby view/i });
      expect(dialog).toHaveAttribute("aria-modal", "true");
      expect(within(dialog).getByRole("button", { name: /close/i })).toBeInTheDocument();
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(opener).toHaveFocus();
    });

    it("traps Tab in blog dialog and restores focus to read-more", async () => {
      const user = userEvent.setup();
      render(<BlogBlock template="default" posts={blogPosts} readMoreText="Read more" />);
      const trigger = screen.getByRole("button", { name: /read more/i });
      await user.click(trigger);
      const dialog = screen.getByRole("dialog");
      const closeBtn = within(dialog).getByRole("button", { name: /close/i });
      expect(closeBtn).toHaveFocus();
      await user.tab();
      expect(closeBtn).toHaveFocus();
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });
});