import BLOCK_COMPONENTS from "../blocks";
import { blockDataFromPuckRenderProps } from "./featureComponentAdapters";
import VoucherIdPickerField from "./VoucherIdPickerField";
import { PortfolioViewProvider } from "../context/PortfolioViewContext";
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

const PUCK_SOCIAL_PREVIEW_PORTFOLIO = {
  _id: "puck-social-preview",
  template: "agent",
  socialLinks: {
    github: "https://github.com/example",
    linkedin: "https://linkedin.com/in/example",
    website: "https://example.test",
  },
  sections: [],
};

/**
 * Merges owner GET /api/portfolios/components config with client render() functions.
 * Backend ships ComponentConfig minus render; Puck requires render at runtime.
 */
export function buildPuckEditorConfig(serializableConfig, template) {
  if (!serializableConfig) {
    return { root: { fields: {} }, components: {} };
  }

  const components = {};
  const source = serializableConfig.components || {};
  for (const [type, definition] of Object.entries(source)) {
    if (type === "BookingRequest" && !isComponentBookingEnabled()) {
      continue;
    }
    if (type === "Faq" && !isComponentFaqEnabled()) {
      continue;
    }
    if (type === "Blog" && !isComponentBlogEnabled()) {
      continue;
    }
    if (type === "VideoEmbed" && !isComponentVideoEnabled()) {
      continue;
    }
    if (type === "Team" && !isComponentTeamEnabled()) {
      continue;
    }
    if (type === "Stats" && !isComponentStatsEnabled()) {
      continue;
    }
    if (type === "Projects" && !isComponentProjectsEnabled()) {
      continue;
    }
    if (type === "Certifications" && !isComponentCertificationsEnabled()) {
      continue;
    }
    if (type === "ClientLogos" && !isComponentClientLogosEnabled()) {
      continue;
    }
    if (type === "CaseStudy" && !isComponentCaseStudyEnabled()) {
      continue;
    }
    if (type === "Process" && !isComponentProcessEnabled()) {
      continue;
    }
    if (type === "Languages" && !isComponentLanguagesEnabled()) {
      continue;
    }
    const blockType = definition?.metadata?.blockType;
    const Block = blockType ? BLOCK_COMPONENTS[blockType] : null;
    let fields = definition.fields;
    if (type === "Services" && definition?.fields?.items) {
      const itemFields = definition.fields.items;
      fields = {
        ...definition.fields,
        items: {
          ...itemFields,
          getItemSummary: (item) => {
            const label = String(item?.title || "").trim();
            return label || "Service";
          },
          arrayFields: {
            ...itemFields.arrayFields,
            features: itemFields.arrayFields?.features
              ? {
                  ...itemFields.arrayFields.features,
                  getItemSummary: (row) => String(row?.text || "").trim() || "Bullet",
                }
              : itemFields.arrayFields?.features,
          },
        },
      };
    }

    const componentConfig = {
      ...definition,
      fields,
      render: (props) => {
        if (!Block) return null;
        const blockData = blockDataFromPuckRenderProps(type, props, template);
        if (blockType === "socialLinks") {
          return (
            <PortfolioViewProvider portfolio={{ ...PUCK_SOCIAL_PREVIEW_PORTFOLIO, template }}>
              <Block template={template} {...blockData} editorPreview />
            </PortfolioViewProvider>
          );
        }
        if (blockType === "bookingRequest") {
          return (
            <Block
              template={template}
              {...blockData}
              sectionId={props.id}
              editorPreview
            />
          );
        }
        const block = (
          <Block template={template} {...blockData} editorPreview />
        );
        if (template === "agent" && blockType === "services") {
          return <div className="portfolio-theme-agent min-h-[12rem]">{block}</div>;
        }
        return block;
      },
    };

    if (type === "VoucherOffer" && definition?.fields?.voucherId) {
      componentConfig.fields = {
        ...definition.fields,
        voucherId: {
          ...definition.fields.voucherId,
          type: "custom",
          render: VoucherIdPickerField,
        },
      };
    }

    components[type] = componentConfig;
  }

  return {
    root: serializableConfig.root ? { ...serializableConfig.root, render: () => null } : { fields: {} },
    components,
  };
}