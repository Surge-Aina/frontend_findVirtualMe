import React from "react";
import { cleanup, render } from "@testing-library/react";
import HeroBlock from "../blocks/HeroBlock";
import { isSanitizeBackgroundImagesEnabled } from "../sanitizeBackgroundImagesFlag";
import SectionPageBanner from "../SectionPageBanner";
import { PortfolioNavBrandMark } from "../PortfolioNavBrand";

const SAFE_PNG = "data:image/png;base64,abcd1234";
const BREAKOUT = 'https://ok.test/a.png) ; background: red; (';
const LEGACY_SAFE_BG = "https://cdn.example.test/legacy-banner.jpg";

function resetFlags() {
  import.meta.env.VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED = "";
  import.meta.env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED = "";
}

describe("CSS backgroundImage sanitization", () => {
  afterEach(() => {
    resetFlags();
    cleanup();
  });

  describe("flag OFF parity", () => {
    beforeEach(resetFlags);

    it.each([
      ["https", "https://cdn.example.test/bg.jpg"],
      ["javascript legacy", "javascript:alert(1)"],
      ["zero", 0],
      ["empty", ""],
      ["null", null],
      ["undefined", undefined],
    ])("hero healthcare backgroundImage=%p matches stable markup", (_label, backgroundImage) => {
      const ui = (
        <HeroBlock template="healthcare" practiceName="C" backgroundImage={backgroundImage} />
      );
      const { container: a } = render(ui);
      const htmlA = a.innerHTML;
      cleanup();
      const { container: b } = render(ui);
      expect(b.innerHTML).toBe(htmlA);
    });

    it("section page banner keeps legacy inline style parity", () => {
      const ui = (
        <SectionPageBanner
          template="healthcare"
          sectionType="services"
          pageBanner={{ backgroundImage: LEGACY_SAFE_BG, bannerBackground: "image" }}
        />
      );
      const { container: a } = render(ui);
      const htmlA = a.innerHTML;
      cleanup();
      const { container: b } = render(ui);
      expect(b.innerHTML).toBe(htmlA);
      expect(htmlA).toContain(LEGACY_SAFE_BG);
    });

    it("nav brand keeps legacy inline style parity for initials image", () => {
      const ui = (
        <PortfolioNavBrandMark
          template="agent"
          navBrand={{
            mode: "initials",
            initialsText: "AB",
            initialsFill: "image",
            initialsBgImageUrl: LEGACY_SAFE_BG,
          }}
        />
      );
      const { container: a } = render(ui);
      const htmlA = a.innerHTML;
      cleanup();
      const { container: b } = render(ui);
      expect(b.innerHTML).toBe(htmlA);
      expect(htmlA).toContain(LEGACY_SAFE_BG);
    });
  });

  describe("block-images flag only (background flag OFF)", () => {
    beforeEach(() => {
      resetFlags();
      import.meta.env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED = "true";
    });

    it("hero block sanitizer applies without background-image CSS quoting", () => {
      expect(isSanitizeBackgroundImagesEnabled()).toBe(false);
      const { container: blocked } = render(
        <HeroBlock
          template="healthcare"
          practiceName="C"
          backgroundImage="javascript:alert(1)"
        />
      );
      expect(blocked.querySelector("section").style.backgroundImage).toBe("");

      cleanup();
      const { container: safe } = render(
        <HeroBlock
          template="healthcare"
          practiceName="C"
          backgroundImage="https://cdn.example.test/bg.jpg"
        />
      );
      expect(safe.querySelector("section").style.backgroundImage).toContain(
        "https://cdn.example.test/bg.jpg"
      );
    });
  });

  describe("VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED=true", () => {
    beforeEach(() => {
      resetFlags();
      import.meta.env.VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED = "true";
    });

    it("hero uses quoted safe url and drops breakout payloads", () => {
      const { container: bad } = render(
        <HeroBlock template="healthcare" practiceName="C" backgroundImage={BREAKOUT} />
      );
      expect(bad.querySelector("section").style.backgroundImage).toBe("");

      cleanup();
      const { container: good } = render(
        <HeroBlock
          template="healthcare"
          practiceName="C"
          backgroundImage="https://cdn.example.test/bg.jpg"
        />
      );
      expect(good.querySelector("section").style.backgroundImage).toBe(
        'url("https://cdn.example.test/bg.jpg")'
      );
    });

    it("section banner rejects unsafe backgrounds", () => {
      const { container: bad } = render(
        <SectionPageBanner
          template="healthcare"
          sectionType="services"
          pageBanner={{ backgroundImage: "javascript:alert(1)", bannerBackground: "image" }}
        />
      );
      expect(bad.innerHTML).not.toMatch(/javascript:/i);

      cleanup();
      const { container: breakout } = render(
        <SectionPageBanner
          template="healthcare"
          sectionType="services"
          pageBanner={{ backgroundImage: BREAKOUT, bannerBackground: "image" }}
        />
      );
      expect(breakout.innerHTML).not.toContain(BREAKOUT);

      cleanup();
      const { container: good } = render(
        <SectionPageBanner
          template="healthcare"
          sectionType="services"
          pageBanner={{ backgroundImage: "/path.png" }}
        />
      );
      expect(good.querySelector(".bg-cover").style.backgroundImage).toBe('url("/path.png")');
    });

    it("nav brand rejects unsafe initials background", () => {
      const { container } = render(
        <PortfolioNavBrandMark
          template="agent"
          navBrand={{
            mode: "initials",
            initialsText: "AB",
            initialsFill: "image",
            initialsBgImageUrl: "data:image/svg+xml,<svg/>",
          }}
        />
      );
      expect(container.querySelector("span").style.backgroundImage).toBe("");
    });
  });

  describe("both image flags ON", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_BACKGROUND_IMAGES_ENABLED = "true";
      import.meta.env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED = "true";
    });

    it("hero background uses quoted CSS url", () => {
      const { container } = render(
        <HeroBlock
          template="healthcare"
          practiceName="C"
          backgroundImage={SAFE_PNG}
        />
      );
      expect(container.querySelector("section").style.backgroundImage).toBe(`url("${SAFE_PNG}")`);
    });
  });
});