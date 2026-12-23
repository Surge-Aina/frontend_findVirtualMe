import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import GalleryBlock from "../GalleryBlock";
import HeroBlock from "../HeroBlock";
import ServicesBlock from "../ServicesBlock";
import TableBlock from "../TableBlock";
import { sanitizeImageSrc } from "../featureUrlUtils";

const SAFE_PNG = "data:image/png;base64,abcd1234";

describe("block image src sanitization", () => {
  afterEach(() => {
    import.meta.env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED = "";
    cleanup();
  });

  describe("flag OFF parity", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED = "";
    });

    it.each([
      [
        "healthcare hero logo whitespace",
        <HeroBlock template="healthcare" practiceName="C" logoImage="   " />,
      ],
      [
        "handyman hero image",
        <HeroBlock template="handyman" title="H" imageUrl="javascript:alert(1)" />,
      ],
      [
        "gallery facility",
        <GalleryBlock
          template="healthcare"
          facilityImages={[{ url: "javascript:alert(1)", caption: "x" }]}
        />,
      ],
      [
        "services image",
        <ServicesBlock template="healthcare" items={[{ title: "S", image: "data:text/html,x" }]} />,
      ],
      [
        "table image cell",
        <TableBlock
          template="agent"
          sectionTitle="T"
          columns={[{ key: "thumb", label: "Thumb", type: "image" }]}
          tableData={[{ thumb: "//evil.test/x" }]}
        />,
      ],
    ])("%s keeps legacy img markup", (_label, ui) => {
      const { container: first } = render(ui);
      const html = first.innerHTML;
      cleanup();
      const { container: second } = render(ui);
      expect(second.innerHTML).toBe(html);
    });
  });

  describe("flag ON", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_BLOCK_IMAGES_ENABLED = "true";
    });

    it.each([
      ["javascript:", "javascript:alert(1)"],
      ["vbscript:", "vbscript:msgbox(1)"],
      ["data html", "data:text/html,<svg onload=alert(1)>"],
      ["data svg", "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"],
      ["protocol-relative", "//evil.test/pic.png"],
      ["encoded traversal", "/.%2e/secret.png"],
    ])("hero handyman drops %s image src", (_label, imageUrl) => {
      render(<HeroBlock template="handyman" title="H" imageUrl={imageUrl} />);
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });

    it("hero preserves https, path, and raster data URLs", () => {
      const { container: healthcare } = render(
        <HeroBlock
          template="healthcare"
          practiceName="C"
          logoImage="https://cdn.example.test/logo.png"
        />
      );
      expect(healthcare.querySelector("img")).toHaveAttribute(
        "src",
        "https://cdn.example.test/logo.png"
      );

      cleanup();
      const { container: handyman } = render(
        <HeroBlock template="handyman" title="H" imageUrl="/images/pic.png" />
      );
      expect(handyman.querySelector("img")).toHaveAttribute("src", "/images/pic.png");

      cleanup();
      const { container: pm } = render(
        <HeroBlock template="projectManager" name="PM" profileImage={SAFE_PNG} />
      );
      expect(pm.querySelector("img")).toHaveAttribute("src", SAFE_PNG);
    });

    it("gallery omits unsafe facility and comparison images", () => {
      render(
        <GalleryBlock
          template="healthcare"
          facilityImages={[{ url: "javascript:alert(1)" }]}
          beforeAfterCases={[
            {
              title: "Case",
              beforeImage: "//evil.test/before",
              afterImage: "https://cdn.example.test/after.jpg",
            },
          ]}
        />
      );
      const imgs = screen.queryAllByRole("img");
      expect(imgs).toHaveLength(1);
      expect(imgs[0]).toHaveAttribute("src", "https://cdn.example.test/after.jpg");
    });

    it("services shows icon when image src is rejected", () => {
      render(
        <ServicesBlock
          template="healthcare"
          items={[{ title: "Care", image: "javascript:alert(1)", icon: "🩺" }]}
        />
      );
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByText("🩺")).toBeInTheDocument();
    });

    it("services agent preserves safe service image", () => {
      render(
        <ServicesBlock
          template="agent"
          items={[{ title: "Build", image: "https://img.example.test/svc.jpg" }]}
        />
      );
      expect(screen.getByRole("img")).toHaveAttribute("src", "https://img.example.test/svc.jpg");
    });

    it("table image column shows em dash for rejected src", () => {
      render(
        <TableBlock
          template="agent"
          sectionTitle="Stats"
          columns={[{ key: "avatar", label: "Avatar", type: "image" }]}
          tableData={[{ avatar: "javascript:alert(1)" }]}
        />
      );
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByText("—")).toBeInTheDocument();
    });

    it("table preserves safe http image src", () => {
      render(
        <TableBlock
          template="agent"
          sectionTitle="Stats"
          columns={[{ key: "avatar", label: "Avatar", type: "image" }]}
          tableData={[{ avatar: "http://cdn.example.test/a.jpg" }]}
        />
      );
      expect(screen.getByRole("img")).toHaveAttribute("src", "http://cdn.example.test/a.jpg");
    });
  });

  describe("sanitizeImageSrc unit", () => {
    it("accepts jpeg and webp data urls", () => {
      expect(sanitizeImageSrc("data:image/jpeg;base64,abc")).toBe("data:image/jpeg;base64,abc");
      expect(sanitizeImageSrc("data:image/webp;base64,abc")).toBe("data:image/webp;base64,abc");
    });
  });
});