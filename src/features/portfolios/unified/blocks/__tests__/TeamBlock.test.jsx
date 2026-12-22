import React from "react";
import { render, screen } from "@testing-library/react";
import TeamBlock from "../TeamBlock";

describe("TeamBlock", () => {
  const prevFlag = import.meta.env.VITE_COMPONENT_TEAM_ENABLED;

  afterEach(() => {
    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = prevFlag;
  });

  describe("VITE_COMPONENT_TEAM_ENABLED off (legacy)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "";
    });

    it("renders section title and member name", () => {
      render(
        <TeamBlock
          template="agent"
          sectionTitle="Our team"
          items={[{ name: "Jordan Lee", role: "PM", bio: "Ships on time." }]}
        />
      );
      expect(screen.getByRole("heading", { name: /our team/i })).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /jordan lee/i })).toBeInTheDocument();
    });

    it("renders profile link when profileUrl set", () => {
      render(
        <TeamBlock
          items={[
            {
              name: "Sam",
              role: "Dev",
              bio: "Bio",
              profileUrl: "https://example.com/sam",
            },
          ]}
        />
      );
      const link = screen.getByRole("link", { name: /view profile/i });
      expect(link).toHaveAttribute("href", "https://example.com/sam");
    });

    it("still uses unsafe imageUrl as img src (legacy behavior)", () => {
      render(
        <TeamBlock
          items={[
            {
              name: "Risky",
              role: "Dev",
              bio: "Bio",
              imageUrl: "javascript:alert(1)",
            },
          ]}
        />
      );
      expect(screen.getByRole("img", { name: /risky/i })).toHaveAttribute("src", "javascript:alert(1)");
    });
  });

  describe("VITE_COMPONENT_TEAM_ENABLED on (sanitized)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "true";
    });

    it("sanitizes imageUrl and profileUrl for https and same-site paths", () => {
      render(
        <TeamBlock
          items={[
            {
              name: "Alex Safe",
              role: "Lead",
              bio: "Bio",
              imageUrl: "https://cdn.example.test/alex.jpg",
              profileUrl: "/team/alex",
            },
          ]}
        />
      );
      expect(screen.getByRole("img", { name: /alex safe/i })).toHaveAttribute(
        "src",
        "https://cdn.example.test/alex.jpg"
      );
      expect(screen.getByRole("link", { name: /view profile/i })).toHaveAttribute("href", "/team/alex");
    });

    it("falls back to initials and hides profile link for javascript and data URLs", () => {
      render(
        <TeamBlock
          items={[
            {
              name: "Pat Example",
              role: "Design",
              bio: "Bio",
              imageUrl: "javascript:alert(1)",
              profileUrl: "data:text/html,evil",
            },
          ]}
        />
      );
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByText("PE")).toBeInTheDocument();
      expect(screen.queryByRole("link", { name: /view profile/i })).not.toBeInTheDocument();
    });
  });
});