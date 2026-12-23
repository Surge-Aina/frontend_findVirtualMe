import { render, screen } from "@testing-library/react";
import { buildPuckEditorConfig } from "../buildPuckEditorConfig";

const serializable = {
  root: { fields: { title: { type: "text" } }, defaultProps: { title: "" } },
  components: {
    ContactLeadForm: {
      label: "Contact",
      fields: {},
      defaultProps: { headline: "Hi" },
      metadata: { blockType: "contact" },
    },
  },
};

describe("buildPuckEditorConfig", () => {
  it("attaches render functions to backend config", () => {
    const config = buildPuckEditorConfig(serializable, "agent");
    expect(typeof config.components.ContactLeadForm.render).toBe("function");
    expect(config.components.ContactLeadForm.label).toBe("Contact");
  });

  it("labels Services array items by title", () => {
    const withServices = {
      ...serializable,
      components: {
        Services: {
          label: "Services",
          fields: {
            title: { type: "text" },
            items: {
              type: "array",
              arrayFields: {
                title: { type: "text" },
                features: { type: "array", arrayFields: { text: { type: "text" } } },
              },
            },
          },
          defaultProps: { title: "Services", items: [] },
          metadata: { blockType: "services" },
        },
      },
    };
    const config = buildPuckEditorConfig(withServices, "agent");
    const itemsField = config.components.Services.fields.items;
    expect(itemsField.getItemSummary({ title: "Corporate trays" })).toBe("Corporate trays");
    expect(itemsField.getItemSummary({ title: "" })).toBe("Service");
  });

  it("replaces VoucherOffer voucherId with owner voucher picker", () => {
    const withVoucher = {
      ...serializable,
      components: {
        ...serializable.components,
        VoucherOffer: {
          label: "Voucher",
          fields: { voucherId: { type: "text", label: "Voucher" } },
          defaultProps: { voucherId: "" },
          metadata: { blockType: "voucherOffer" },
        },
      },
    };
    const config = buildPuckEditorConfig(withVoucher, "agent");
    expect(config.components.VoucherOffer.fields.voucherId.type).toBe("custom");
    expect(typeof config.components.VoucherOffer.fields.voucherId.render).toBe("function");
  });

  it("omits Faq from puck config when VITE_COMPONENT_FAQ_ENABLED is off", () => {
    const withFaq = {
      root: serializable.root,
      components: {
        Faq: {
          label: "FAQ",
          fields: {},
          defaultProps: { sectionTitle: "Questions", items: [] },
          metadata: { blockType: "faq" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_FAQ_ENABLED;
    import.meta.env.VITE_COMPONENT_FAQ_ENABLED = "";
    const config = buildPuckEditorConfig(withFaq, "agent");
    expect(config.components.Faq).toBeUndefined();
    import.meta.env.VITE_COMPONENT_FAQ_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withFaq, "agent");
    expect(typeof enabled.components.Faq.render).toBe("function");
    import.meta.env.VITE_COMPONENT_FAQ_ENABLED = prev;
  });

  it("omits Team from puck config when VITE_COMPONENT_TEAM_ENABLED is off", () => {
    const withTeam = {
      root: serializable.root,
      components: {
        Team: {
          label: "Team",
          fields: {},
          defaultProps: { sectionTitle: "Team", items: [] },
          metadata: { blockType: "team" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_TEAM_ENABLED;
    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "";
    const config = buildPuckEditorConfig(withTeam, "agent");
    expect(config.components.Team).toBeUndefined();
    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withTeam, "agent");
    expect(typeof enabled.components.Team.render).toBe("function");
    import.meta.env.VITE_COMPONENT_TEAM_ENABLED = prev;
  });

  it("omits Stats from puck config when VITE_COMPONENT_STATS_ENABLED is off", () => {
    const withStats = {
      root: serializable.root,
      components: {
        Stats: {
          label: "Stats",
          fields: {},
          defaultProps: { yearsExperience: "0" },
          metadata: { blockType: "stats" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_STATS_ENABLED;
    import.meta.env.VITE_COMPONENT_STATS_ENABLED = "";
    const config = buildPuckEditorConfig(withStats, "healthcare");
    expect(config.components.Stats).toBeUndefined();
    import.meta.env.VITE_COMPONENT_STATS_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withStats, "healthcare");
    expect(typeof enabled.components.Stats.render).toBe("function");
    import.meta.env.VITE_COMPONENT_STATS_ENABLED = prev;
  });

  it("omits Certifications and ClientLogos independently when their flags are off", () => {
    const withGated = {
      root: serializable.root,
      components: {
        Certifications: {
          label: "Certifications",
          fields: {},
          defaultProps: { sectionTitle: "Certifications", items: [] },
          metadata: { blockType: "certifications" },
        },
        ClientLogos: {
          label: "Client logos",
          fields: {},
          defaultProps: { sectionTitle: "Trusted by", items: [] },
          metadata: { blockType: "clientLogos" },
        },
      },
    };
    const prevCert = import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED;
    const prevLogo = import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED;
    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = "";
    expect(buildPuckEditorConfig(withGated, "agent").components.Certifications).toBeUndefined();
    expect(buildPuckEditorConfig(withGated, "agent").components.ClientLogos).toBeUndefined();

    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "true";
    const certOn = buildPuckEditorConfig(withGated, "agent");
    expect(typeof certOn.components.Certifications.render).toBe("function");
    expect(certOn.components.ClientLogos).toBeUndefined();

    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = "true";
    const logoOn = buildPuckEditorConfig(withGated, "agent");
    expect(logoOn.components.Certifications).toBeUndefined();
    expect(typeof logoOn.components.ClientLogos.render).toBe("function");

    import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = prevCert;
    import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = prevLogo;
  });

  it("omits Process and Languages independently when their flags are off", () => {
    const withGated = {
      root: serializable.root,
      components: {
        Process: {
          label: "Process steps",
          fields: {},
          defaultProps: { sectionTitle: "Workflow", steps: [] },
          metadata: { blockType: "process" },
        },
        Languages: {
          label: "Languages",
          fields: {},
          defaultProps: { sectionTitle: "Languages", items: [] },
          metadata: { blockType: "languages" },
        },
      },
    };
    const prevProcess = import.meta.env.VITE_COMPONENT_PROCESS_ENABLED;
    const prevLanguages = import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED;
    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED = "";
    expect(buildPuckEditorConfig(withGated, "handyman").components.Process).toBeUndefined();
    expect(buildPuckEditorConfig(withGated, "agent").components.Languages).toBeUndefined();

    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = "true";
    const processOn = buildPuckEditorConfig(withGated, "handyman");
    expect(typeof processOn.components.Process.render).toBe("function");
    expect(processOn.components.Languages).toBeUndefined();

    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = "";
    import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED = "true";
    const languagesOn = buildPuckEditorConfig(withGated, "agent");
    expect(languagesOn.components.Process).toBeUndefined();
    expect(typeof languagesOn.components.Languages.render).toBe("function");

    import.meta.env.VITE_COMPONENT_PROCESS_ENABLED = prevProcess;
    import.meta.env.VITE_COMPONENT_LANGUAGES_ENABLED = prevLanguages;
  });

  it("omits CaseStudy from puck config when VITE_COMPONENT_CASE_STUDY_ENABLED is off", () => {
    const withCaseStudy = {
      root: serializable.root,
      components: {
        CaseStudy: {
          label: "Case study",
          fields: {},
          defaultProps: { title: "", link: "" },
          metadata: { blockType: "caseStudy" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED;
    import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = "";
    expect(buildPuckEditorConfig(withCaseStudy, "agent").components.CaseStudy).toBeUndefined();
    import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withCaseStudy, "agent");
    expect(typeof enabled.components.CaseStudy.render).toBe("function");
    import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = prev;
  });

  it("omits Projects from puck config when VITE_COMPONENT_PROJECTS_ENABLED is off", () => {
    const withProjects = {
      root: serializable.root,
      components: {
        Projects: {
          label: "Projects",
          fields: {},
          defaultProps: { sectionTitle: "Projects", items: [] },
          metadata: { blockType: "projects" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED;
    import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = "";
    const config = buildPuckEditorConfig(withProjects, "agent");
    expect(config.components.Projects).toBeUndefined();
    import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withProjects, "agent");
    expect(typeof enabled.components.Projects.render).toBe("function");
    import.meta.env.VITE_COMPONENT_PROJECTS_ENABLED = prev;
  });

  it("omits VideoEmbed from puck config when VITE_COMPONENT_VIDEO_ENABLED is off", () => {
    const withVideo = {
      root: serializable.root,
      components: {
        VideoEmbed: {
          label: "Video",
          fields: {},
          defaultProps: { sectionTitle: "Featured video" },
          metadata: { blockType: "videoEmbed" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_VIDEO_ENABLED;
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = "";
    const config = buildPuckEditorConfig(withVideo, "agent");
    expect(config.components.VideoEmbed).toBeUndefined();
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withVideo, "agent");
    expect(typeof enabled.components.VideoEmbed.render).toBe("function");
    import.meta.env.VITE_COMPONENT_VIDEO_ENABLED = prev;
  });

  it("omits Blog from puck config when VITE_COMPONENT_BLOG_ENABLED is off", () => {
    const withBlog = {
      root: serializable.root,
      components: {
        Blog: {
          label: "Blog",
          fields: {},
          defaultProps: { sectionTitle: "Articles", posts: [] },
          metadata: { blockType: "blog" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_BLOG_ENABLED;
    import.meta.env.VITE_COMPONENT_BLOG_ENABLED = "";
    const config = buildPuckEditorConfig(withBlog, "agent");
    expect(config.components.Blog).toBeUndefined();
    import.meta.env.VITE_COMPONENT_BLOG_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withBlog, "agent");
    expect(typeof enabled.components.Blog.render).toBe("function");
    import.meta.env.VITE_COMPONENT_BLOG_ENABLED = prev;
  });

  it("omits BookingRequest from puck config when VITE_COMPONENT_BOOKING_ENABLED is off", () => {
    const withBooking = {
      root: serializable.root,
      components: {
        BookingRequest: {
          label: "Booking request",
          fields: {},
          defaultProps: { sectionTitle: "Book" },
          metadata: { blockType: "bookingRequest" },
        },
      },
    };
    const prev = import.meta.env.VITE_COMPONENT_BOOKING_ENABLED;
    import.meta.env.VITE_COMPONENT_BOOKING_ENABLED = "";
    const config = buildPuckEditorConfig(withBooking, "agent");
    expect(config.components.BookingRequest).toBeUndefined();
    import.meta.env.VITE_COMPONENT_BOOKING_ENABLED = "true";
    const enabled = buildPuckEditorConfig(withBooking, "agent");
    expect(typeof enabled.components.BookingRequest.render).toBe("function");
    import.meta.env.VITE_COMPONENT_BOOKING_ENABLED = prev;
  });

  it("wraps SocialLinks preview with placeholder portfolio context", () => {
    const withSocial = {
      root: serializable.root,
      components: {
        SocialLinks: {
          label: "Social",
          fields: {},
          defaultProps: {
            title: "Connect",
            platforms: { github: true, twitter: false, linkedin: false, website: false },
          },
          metadata: { blockType: "socialLinks" },
        },
      },
    };
    const config = buildPuckEditorConfig(withSocial, "agent");
    render(config.components.SocialLinks.render({ title: "Connect", platforms: { github: true } }));
    expect(screen.getByLabelText("GitHub")).toBeInTheDocument();
  });
});