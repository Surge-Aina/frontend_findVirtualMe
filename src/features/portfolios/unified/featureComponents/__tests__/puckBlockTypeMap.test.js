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