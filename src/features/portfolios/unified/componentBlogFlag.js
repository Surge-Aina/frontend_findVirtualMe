/** Public + editor gate for the Blog Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentBlogEnabled(env = import.meta.env) {
  return String(env.VITE_COMPONENT_BLOG_ENABLED || "") === "true";
}