import {
  BLOCK_TYPE_TO_PUCK_TYPE,
  isFeatureSectionBlockType,
  puckTypeForBlockType,
  sectionToPuckComponentData,
} from "../puckBlockTypeMap";

describe("puckBlockTypeMap", () => {
  it("maps feature block types to Puck component types", () => {
    expect(puckTypeForBlockType("contact")).toBe("ContactLeadForm");
    expect(BLOCK_TYPE_TO_PUCK_TYPE.gallery).toBe("Gallery");
    expect(puckTypeForBlockType("socialLinks")).toBe("SocialLinks");
    expect(puckTypeForBlockType("qrCode")).toBe("QrCode");
    expect(puckTypeForBlockType("voucherOffer")).toBe("VoucherOffer");
    expect(puckTypeForBlockType("bookingRequest")).toBe("BookingRequest");
  });

  it("treats faq as a feature section only when FAQ flag is on", () => {
    const prev = import.meta.env.VITE_COMPONENT_FAQ_ENABLED;
    import.meta.env.VITE_COMPONENT_FAQ_ENABLED = "";
    expect(isFeatureSectionBlockType("faq")).toBe(false);
    expect(puckTypeForBlockType("faq")).toBeNull();
    import.meta.env.VITE_COMPONENT_FAQ_ENABLED = "true";
    expect(isFeatureSectionBlockType("faq")).toBe(true);
    expect(puckTypeForBlockType("faq")).toBe("Faq");
    import.meta.env.VITE_COMPONENT_FAQ_ENABLED = prev;
  });

  it("treats team and stats independently behind their flags", () => {
    const prevTeam = import.meta.env.VITE_COMPONENT_TEAM_ENABLED;
    const prevStats = import.meta.env.VITE_COMPONENT_STATS_ENABLED;
    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "";
    import.meta.env.VITE_COMPONENT_STATS_ENABLED = "";
    expect(isFeatureSectionBlockType("team")).toBe(false);
    expect(isFeatureSectionBlockType("stats")).toBe(false);
    expect(puckTypeForBlockType("team")).toBeNull();
    expect(puckTypeForBlockType("stats")).toBeNull();

    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "true";
    expect(isFeatureSectionBlockType("team")).toBe(true);
    expect(isFeatureSectionBlockType("stats")).toBe(false);
    expect(puckTypeForBlockType("team")).toBe("Team");
    expect(puckTypeForBlockType("stats")).toBeNull();

    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "";
    import.meta.env.VITE_COMPONENT_STATS_ENABLED = "true";
    expect(isFeatureSectionBlockType("team")).toBe(false);
    expect(isFeatureSectionBlockType("stats")).toBe(true);
    expect(puckTypeForBlockType("stats")).toBe("Stats");

    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = prevTeam;
    import.meta.env.VITE_COMPONENT_STATS_ENABLED = prevStats;
  });

  it("treats videoEmbed as a feature section only when Video flag is on", () => {
    const prev = import.meta.env.VITE_COMPONENT_VIDEO_ENABLED;
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = "";
    expect(isFeatureSectionBlockType("videoEmbed")).toBe(false);
    expect(puckTypeForBlockType("videoEmbed")).toBeNull();
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = "true";
    expect(isFeatureSectionBlockType("videoEmbed")).toBe(true);
    expect(puckTypeForBlockType("videoEmbed")).toBe("VideoEmbed");
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = prev;
  });

  it("treats blog as a feature section only when Blog flag is on", () => {
    const prev = import.meta.env.VITE_COMPONENT_BLOG_ENABLED;
    import.meta.env.VITE_COMPONENT_BLOG_ENABLED = "";
    expect(isFeatureSectionBlockType("blog")).toBe(false);
    expect(puckTypeForBlockType("blog")).toBeNull();
    import.meta.env.VITE_COMPONENT_BLOG_ENABLED = "true";
    expect(isFeatureSectionBlockType("blog")).toBe(true);
    expect(puckTypeForBlockType("blog")).toBe("Blog");
    import.meta.env.VITE_COMPONENT_BLOG_ENABLED = prev;
  });

  it("treats certifications and clientLogos independently behind their flags", () => {
    const prevCert = import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED;
    const prevLogo = import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED;
    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = "";
    expect(isFeatureSectionBlockType("certifications")).toBe(false);
    expect(isFeatureSectionBlockType("clientLogos")).toBe(false);

    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "true";
    expect(isFeatureSectionBlockType("certifications")).toBe(true);
    expect(isFeatureSectionBlockType("clientLogos")).toBe(false);
    expect(puckTypeForBlockType("certifications")).toBe("Certifications");
    expect(puckTypeForBlockType("clientLogos")).toBeNull();

    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = "true";
    expect(isFeatureSectionBlockType("certifications")).toBe(false);
    expect(isFeatureSectionBlockType("clientLogos")).toBe(true);
    expect(puckTypeForBlockType("clientLogos")).toBe("ClientLogos");

    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = prevCert;
    import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = prevLogo;
  });

  it("treats process and languages independently behind their flags", () => {
    const prevProcess = import.meta.env.VITE_COMPONENT_PROCESS_ENABLED;
    const prevLanguages = import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED;
    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED = "";
    expect(isFeatureSectionBlockType("process")).toBe(false);
    expect(isFeatureSectionBlockType("languages")).toBe(false);
    expect(puckTypeForBlockType("process")).toBeNull();
    expect(puckTypeForBlockType("languages")).toBeNull();

    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = "true";
    expect(isFeatureSectionBlockType("process")).toBe(true);
    expect(isFeatureSectionBlockType("languages")).toBe(false);
    expect(puckTypeForBlockType("process")).toBe("Process");
    expect(puckTypeForBlockType("languages")).toBeNull();

    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED = "true";
    expect(isFeatureSectionBlockType("process")).toBe(false);
    expect(isFeatureSectionBlockType("languages")).toBe(true);
    expect(puckTypeForBlockType("languages")).toBe("Languages");

    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = prevProcess;
    import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED = prevLanguages;
  });

  it("treats caseStudy as a feature section only when CaseStudy flag is on", () => {
    const prev = import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED;
    import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = "";
    expect(isFeatureSectionBlockType("caseStudy")).toBe(false);
    expect(puckTypeForBlockType("caseStudy")).toBeNull();
    import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = "true";
    expect(isFeatureSectionBlockType("caseStudy")).toBe(true);
    expect(puckTypeForBlockType("caseStudy")).toBe("CaseStudy");
    import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = prev;
  });

  it("treats projects as a feature section only when Projects flag is on", () => {
    const prev = import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED;
    import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = "";
    expect(isFeatureSectionBlockType("projects")).toBe(false);
    expect(puckTypeForBlockType("projects")).toBeNull();
    import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = "true";
    expect(isFeatureSectionBlockType("projects")).toBe(true);
    expect(puckTypeForBlockType("projects")).toBe("Projects");
    import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = prev;
  });

  it("treats bookingRequest as a feature section only when booking flag is on", () => {
    const prev = import.meta.env.VITE_COMPONENT_BOOKING_ENABLED;
    import.meta.env.VITE_COMPONENT_BOOKING_ENABLED = "";
    expect(isFeatureSectionBlockType("bookingRequest")).toBe(false);
    import.meta.env.VITE_COMPONENT_BOOKING_ENABLED = "true";
    expect(isFeatureSectionBlockType("bookingRequest")).toBe(true);
    import.meta.env.VITE_COMPONENT_BOOKING_ENABLED = prev;
  });

  it("builds puck component data via adapters", () => {
    const item = sectionToPuckComponentData(
      {
        _id: "sec1",
        type: "testimonials",
        data: { sectionTitle: "Raves", items: [{ name: "A", quote: "Q" }] },
      },
      "agent"
    );
    expect(item).toEqual({
      type: "Testimonials",
      props: {
        id: "sec1",
        title: "Raves",
        items: [{ author: "A", quote: "Q", rating: 5 }],
      },
    });
  });
});