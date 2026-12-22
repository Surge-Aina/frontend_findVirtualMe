import React from "react";
import { render, screen } from "@testing-library/react";
import BlogBlock from "../BlogBlock";

describe("BlogBlock", () => {
  it("returns null when there are no posts", () => {
    const { container } = render(<BlogBlock template="agent" posts={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders post title and section heading when flag is off (legacy sites)", () => {
    render(
      <BlogBlock
        template="agent"
        sectionTitle="News"
        posts={[{ id: "1", title: "Hello @example.test", excerpt: "Short" }]}
      />
    );
    expect(screen.getByRole("heading", { name: /^news$/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /hello @example\.test/i })).toBeInTheDocument();
  });

  it("renders safe https and same-site image sources", () => {
    const { container } = render(
      <BlogBlock
        template="healthcare"
        posts={[
          {
            title: "Safe post",
            image: "https://cdn.example.test/hero.jpg",
          },
          {
            title: "Relative post",
            image: "/blog/welcome.jpg",
          },
        ]}
      />
    );
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(2);
    expect(imgs[0]).toHaveAttribute("src", "https://cdn.example.test/hero.jpg");
    expect(imgs[1]).toHaveAttribute("src", "/blog/welcome.jpg");
  });

  it("omits unsafe image and link URLs", () => {
    render(
      <BlogBlock
        template="agent"
        posts={[
          {
            title: "Dangerous media",
            image: "javascript:alert(1)",
            url: "data:text/html,evil",
          },
          {
            title: "VBScript",
            image: "vbscript:msgbox(1)",
            url: "vbscript:evil",
          },
        ]}
      />
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /dangerous media/i })).toBeInTheDocument();
  });

  it("renders external link when post url is safe", () => {
    render(
      <BlogBlock
        template="agent"
        posts={[
          {
            title: "Linked post",
            url: "https://articles.example.test/post-1",
          },
        ]}
      />
    );
    const link = screen.getByRole("link", { name: /linked post/i });
    expect(link).toHaveAttribute("href", "https://articles.example.test/post-1");
  });
});