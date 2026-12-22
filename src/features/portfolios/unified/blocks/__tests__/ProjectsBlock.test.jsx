import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import ProjectsBlock from "../ProjectsBlock";

const sampleProject = {
  name: "Alpha App",
  description: "A demo",
  githubUrl: "javascript:alert(1)",
  liveUrl: "data:text/html,bad",
  link: "vbscript:msgbox(1)",
};

describe("ProjectsBlock", () => {
  it("returns null when no items and template is not PM-style", () => {
    const { container } = render(
      <ProjectsBlock template="healthcare" items={[]} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("shows placeholder for agent when items empty", () => {
    render(<ProjectsBlock template="agent" items={[]} />);
    expect(
      screen.getByText(/add examples, offerings/i)
    ).toBeInTheDocument();
  });

  it("renders project name", () => {
    render(
      <ProjectsBlock
        template="agent"
        items={[{ name: "Alpha App", description: "A demo" }]}
      />
    );
    expect(screen.getByRole("heading", { name: /alpha app/i })).toBeInTheDocument();
  });

  describe("VITE_COMPONENT_PROJECTS_ENABLED off (legacy DOM)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = "";
    });

    it("renders stored URLs unsanitized (byte-stable output)", () => {
      const { container: first } = render(
        <ProjectsBlock template="agent" items={[sampleProject]} />
      );
      const html = first.innerHTML;
      cleanup();
      const { container: second } = render(
        <ProjectsBlock template="agent" items={[sampleProject]} />
      );
      expect(second.innerHTML).toBe(html);
      expect(screen.getAllByRole("link")).toHaveLength(3);
      expect(screen.getByRole("link", { name: /github/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /live/i })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /view project/i })).toBeInTheDocument();
    });

    it("does not alter safe https URLs when flag is off", () => {
      render(
        <ProjectsBlock
          template="healthcare"
          items={[
            {
              name: "Legacy",
              link: "https://example.test/item",
            },
          ]}
        />
      );
      expect(screen.getByRole("link", { name: /view project/i })).toHaveAttribute(
        "href",
        "https://example.test/item"
      );
    });
  });

  describe("VITE_COMPONENT_PROJECTS_ENABLED on (sanitized)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = "true";
    });

    it("renders valid https links", () => {
      render(
        <ProjectsBlock
          template="agent"
          items={[
            {
              name: "Safe",
              description: "Ok",
              githubUrl: "https://github.com/org/repo",
              liveUrl: "https://app.example.test",
              link: "https://example.test/project",
            },
          ]}
        />
      );
      expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
        "href",
        "https://github.com/org/repo"
      );
      expect(screen.getByRole("link", { name: /live/i })).toHaveAttribute(
        "href",
        "https://app.example.test/"
      );
      expect(screen.getByRole("link", { name: /view project/i })).toHaveAttribute(
        "href",
        "https://example.test/project"
      );
    });

    it("hides javascript, data, and vbscript URLs", () => {
      render(<ProjectsBlock template="agent" items={[sampleProject]} />);
      expect(screen.queryByRole("link", { name: /github/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /live/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /view project/i })).not.toBeInTheDocument();
    });

    it("allows same-site relative paths when enabled", () => {
      render(
        <ProjectsBlock
          template="agent"
          items={[
            {
              name: "Local",
              link: "/portfolio/project/1",
            },
          ]}
        />
      );
      expect(screen.getByRole("link", { name: /view project/i })).toHaveAttribute(
        "href",
        "/portfolio/project/1"
      );
    });
  });
});