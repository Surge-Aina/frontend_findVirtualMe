import { sectionDataToPuckProps, puckPropsToSectionData } from "./featureComponentAdapters";
import { isComponentBookingEnabled } from "../componentBookingFlag";
import { isComponentFaqEnabled } from "../componentFaqFlag";
import { isComponentBlogEnabled } from "../componentBlogFlag";
import { isComponentVideoEnabled } from "../componentVideoFlag";
import { isComponentTeamEnabled } from "../componentTeamFlag";
import { isComponentStatsEnabled } from "../componentStatsFlag";
import { isComponentProjectsEnabled } from "../componentProjectsFlag";
import { isComponentCertificationsEnabled } from "../componentCertificationsFlag";
import { isComponentClientLogosEnabled } from "../componentClientLogosFlag";
import { isComponentCaseStudyEnabled } from "../componentCaseStudyFlag";
import { isComponentProcessEnabled } from "../componentProcessFlag";
import { isComponentLanguagesEnabled } from "../componentLanguagesFlag";

export { puckPropsToSectionData };

const FEATURE_SECTION_BLOCK_TYPES_CORE = Object.freeze([
  "contact",
  "gallery",
  "services",
  "testimonials",
  "hours",
  "socialLinks",
  "qrCode",
  "voucherOffer",
]);

/** @deprecated Prefer isFeatureSectionBlockType(); bookingRequest is included only when VITE_COMPONENT_BOOKING_ENABLED is on. */
export function getFeatureSectionBlockTypes() {
  const types = [...FEATURE_SECTION_BLOCK_TYPES_CORE];
  if (isComponentBookingEnabled()) {
    types.push("bookingRequest");
  }
  if (isComponentFaqEnabled()) {
    types.push("faq");
  }
  if (isComponentBlogEnabled()) {
    types.push("blog");
  }
  if (isComponentVideoEnabled()) {
    types.push("videoEmbed");
  }
  if (isComponentTeamEnabled()) {
    types.push("team");
  }
  if (isComponentStatsEnabled()) {
    types.push("stats");
  }
  if (isComponentProjectsEnabled()) {
    types.push("projects");
  }
  if (isComponentCertificationsEnabled()) {
    types.push("certifications");
  }
  if (isComponentClientLogosEnabled()) {
    types.push("clientLogos");
  }
  if (isComponentCaseStudyEnabled()) {
    types.push("caseStudy");
  }
  if (isComponentProcessEnabled()) {
    types.push("process");
  }
  if (isComponentLanguagesEnabled()) {
    types.push("languages");
  }
  return Object.freeze(types);
}

export const FEATURE_SECTION_BLOCK_TYPES = FEATURE_SECTION_BLOCK_TYPES_CORE;

export const BLOCK_TYPE_TO_PUCK_TYPE = Object.freeze({
  contact: "ContactLeadForm",
  gallery: "Gallery",
  services: "Services",
  testimonials: "Testimonials",
  hours: "BusinessHours",
  socialLinks: "SocialLinks",
  qrCode: "QrCode",
  voucherOffer: "VoucherOffer",
  bookingRequest: "BookingRequest",
  faq: "Faq",
  blog: "Blog",
  videoEmbed: "VideoEmbed",
  team: "Team",
  stats: "Stats",
  projects: "Projects",
  certifications: "Certifications",
  clientLogos: "ClientLogos",
  caseStudy: "CaseStudy",
  process: "Process",
  languages: "Languages",
});

export const UNIFIED_SITE_TEMPLATES = Object.freeze([
  "healthcare",
  "handyman",
  "projectManager",
  "dataScientist",
  "agent",
]);

export function isUnifiedSiteTemplate(template) {
  return UNIFIED_SITE_TEMPLATES.includes(template);
}

export function isFeatureSectionBlockType(blockType) {
  if (blockType === "bookingRequest") {
    return isComponentBookingEnabled();
  }
  if (blockType === "faq") {
    return isComponentFaqEnabled();
  }
  if (blockType === "blog") {
    return isComponentBlogEnabled();
  }
  if (blockType === "videoEmbed") {
    return isComponentVideoEnabled();
  }
  if (blockType === "team") {
    return isComponentTeamEnabled();
  }
  if (blockType === "stats") {
    return isComponentStatsEnabled();
  }
  if (blockType === "projects") {
    return isComponentProjectsEnabled();
  }
  if (blockType === "certifications") {
    return isComponentCertificationsEnabled();
  }
  if (blockType === "clientLogos") {
    return isComponentClientLogosEnabled();
  }
  if (blockType === "caseStudy") {
    return isComponentCaseStudyEnabled();
  }
  if (blockType === "process") {
    return isComponentProcessEnabled();
  }
  if (blockType === "languages") {
    return isComponentLanguagesEnabled();
  }
  return FEATURE_SECTION_BLOCK_TYPES_CORE.includes(blockType);
}

export function puckTypeForBlockType(blockType) {
  if (blockType === "faq" && !isComponentFaqEnabled()) {
    return null;
  }
  if (blockType === "blog" && !isComponentBlogEnabled()) {
    return null;
  }
  if (blockType === "videoEmbed" && !isComponentVideoEnabled()) {
    return null;
  }
  if (blockType === "team" && !isComponentTeamEnabled()) {
    return null;
  }
  if (blockType === "stats" && !isComponentStatsEnabled()) {
    return null;
  }
  if (blockType === "projects" && !isComponentProjectsEnabled()) {
    return null;
  }
  if (blockType === "certifications" && !isComponentCertificationsEnabled()) {
    return null;
  }
  if (blockType === "clientLogos" && !isComponentClientLogosEnabled()) {
    return null;
  }
  if (blockType === "caseStudy" && !isComponentCaseStudyEnabled()) {
    return null;
  }
  if (blockType === "process" && !isComponentProcessEnabled()) {
    return null;
  }
  if (blockType === "languages" && !isComponentLanguagesEnabled()) {
    return null;
  }
  return BLOCK_TYPE_TO_PUCK_TYPE[blockType] || null;
}

export function blockTypeForPuckType(puckType, config) {
  const entry = config?.components?.[puckType];
  return entry?.metadata?.blockType || null;
}

export function sectionToPuckComponentData(section, template = "agent") {
  const puckType = puckTypeForBlockType(section.type);
  if (!puckType || !section?._id) return null;
  const data = section.data && typeof section.data === "object" ? section.data : {};
  return {
    type: puckType,
    props: {
      id: section._id,
      ...sectionDataToPuckProps(puckType, data, template),
    },
  };
}