/** Public + editor gate for the CaseStudy Puck block (separate from VITE_EDITOR_COMPONENTS_ENABLED). */
export function isComponentCaseStudyEnabled(env = import.meta.env) {
  return env.VITE_COMPONENT_CASE_STUDY_ENABLED === "true";
}