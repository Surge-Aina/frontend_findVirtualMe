import { isComponentBlogEnabled } from "../componentBlogFlag";

describe("componentBlogFlag", () => {
  it("is off when unset", () => {
    expect(isComponentBlogEnabled({ VITE_COMPONENT_BLOG_ENABLED: "" })).toBe(false);
    expect(isComponentBlogEnabled({})).toBe(false);
  });

  it("is on only for exact true", () => {
    expect(isComponentBlogEnabled({ VITE_COMPONENT_BLOG_ENABLED: "true" })).toBe(true);
    expect(isComponentBlogEnabled({ VITE_COMPONENT_BLOG_ENABLED: "TRUE" })).toBe(false);
    expect(isComponentBlogEnabled({ VITE_COMPONENT_BLOG_ENABLED: "1" })).toBe(false);
  });
});