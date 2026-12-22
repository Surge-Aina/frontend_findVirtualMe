import React from "react";
import { render, screen } from "@testing-library/react";
import VideoEmbedBlock from "../VideoEmbedBlock";

const YT_ID = "dQw4w9WgXcQ";

describe("VideoEmbedBlock", () => {
  const prevFlag = import.meta.env.VITE_COMPONENT_VIDEO_ENABLED;

  afterEach(() => {
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = prevFlag;
  });

  describe("VITE_COMPONENT_VIDEO_ENABLED off (legacy)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = "";
    });

    it("normalizes YouTube watch URL to embed iframe src", () => {
      render(
        <VideoEmbedBlock
          template="agent"
          title="Talk"
          embedUrl={`https://www.youtube.com/watch?v=${YT_ID}`}
        />
      );
      const iframe = screen.getByTitle(/talk/i);
      expect(iframe).toHaveAttribute("src", `https://www.youtube.com/embed/${YT_ID}`);
      expect(iframe).not.toHaveAttribute("sandbox");
    });

    it("shows placeholder when no embed or video URL", () => {
      render(<VideoEmbedBlock template="agent" title="Empty" />);
      expect(screen.getByText(/add an embed url or hosted video url/i)).toBeInTheDocument();
      expect(screen.queryByRole("iframe")).not.toBeInTheDocument();
    });

    it("normalizes youtu.be links to embed", () => {
      render(<VideoEmbedBlock template="handyman" embedUrl={`https://youtu.be/${YT_ID}`} />);
      expect(screen.getByTitle(/embedded video/i)).toHaveAttribute(
        "src",
        `https://www.youtube.com/embed/${YT_ID}`
      );
    });

    it("uses native video when embedUrl missing but videoUrl is set", () => {
      render(
        <VideoEmbedBlock
          template="agent"
          videoUrl="https://example.com/video.mp4"
          posterImageUrl="https://example.com/poster.jpg"
        />
      );
      const video = document.querySelector("video");
      expect(video).toHaveAttribute("src", "https://example.com/video.mp4");
      expect(video).toHaveAttribute("poster", "https://example.com/poster.jpg");
    });

    it("shows provider hint text when provided", () => {
      render(
        <VideoEmbedBlock
          template="agent"
          provider="Vimeo"
          embedUrl="https://www.youtube.com/embed/x"
        />
      );
      expect(screen.getByText("Vimeo")).toBeInTheDocument();
    });

    it("still renders iframe for non-allowlisted hosts (legacy behavior)", () => {
      render(
        <VideoEmbedBlock template="agent" embedUrl="https://evil.example.test/x" title="Legacy" />
      );
      expect(screen.getByTitle(/legacy/i)).toHaveAttribute("src", "https://evil.example.test/x");
    });
  });

  describe("VITE_COMPONENT_VIDEO_ENABLED on (strict)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = "true";
    });

    it("normalizes YouTube watch URL to youtube-nocookie embed with sandbox", () => {
      render(
        <VideoEmbedBlock
          template="agent"
          title="Talk"
          embedUrl={`https://www.youtube.com/watch?v=${YT_ID}`}
        />
      );
      const iframe = screen.getByTitle(/talk/i);
      expect(iframe).toHaveAttribute("src", `https://www.youtube-nocookie.com/embed/${YT_ID}`);
      expect(iframe).toHaveAttribute(
        "sandbox",
        "allow-scripts allow-same-origin allow-presentation"
      );
      expect(iframe).toHaveAttribute("referrerPolicy", "strict-origin-when-cross-origin");
    });

    it("normalizes Vimeo and Loom share URLs", () => {
      const { unmount } = render(
        <VideoEmbedBlock template="agent" embedUrl="https://vimeo.com/123456789" />
      );
      expect(screen.getByTitle(/embedded video/i)).toHaveAttribute(
        "src",
        "https://player.vimeo.com/video/123456789"
      );
      unmount();

      render(
        <VideoEmbedBlock template="agent" embedUrl="https://www.loom.com/share/AbCdEf12" />
      );
      expect(screen.getByTitle(/embedded video/i)).toHaveAttribute(
        "src",
        "https://www.loom.com/embed/AbCdEf12"
      );
    });

    it("shows placeholder with no iframe for disallowed embed hosts", () => {
      render(
        <VideoEmbedBlock template="agent" embedUrl="https://evil.example.test/x" title="Blocked" />
      );
      expect(screen.queryByRole("iframe")).not.toBeInTheDocument();
      expect(screen.getByText(/add an embed url or hosted video url/i)).toBeInTheDocument();
    });

    it("shows placeholder for javascript embed URLs", () => {
      render(<VideoEmbedBlock template="agent" embedUrl="javascript:alert(1)" />);
      expect(screen.queryByRole("iframe")).not.toBeInTheDocument();
    });

    it("sanitizes videoUrl and posterImageUrl", () => {
      render(
        <VideoEmbedBlock
          template="agent"
          videoUrl="javascript:alert(1)"
          posterImageUrl="data:image/png;base64,aaaa"
        />
      );
      expect(document.querySelector("video")).toBeNull();
      expect(screen.getByText(/add an embed url or hosted video url/i)).toBeInTheDocument();
    });

    it("allows hosted video when URLs are safe https", () => {
      render(
        <VideoEmbedBlock
          template="agent"
          videoUrl="https://cdn.example.test/clip.mp4"
          posterImageUrl="https://cdn.example.test/poster.jpg"
        />
      );
      const video = document.querySelector("video");
      expect(video).toHaveAttribute("src", "https://cdn.example.test/clip.mp4");
      expect(video).toHaveAttribute("poster", "https://cdn.example.test/poster.jpg");
    });
  });
});