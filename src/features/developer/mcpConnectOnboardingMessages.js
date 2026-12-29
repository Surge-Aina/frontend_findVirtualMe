export const MCP_CONNECT_KEYS_CALLOUT_TITLE = "Connecting Grok, Claude, or ChatGPT?";
export const MCP_CONNECT_KEYS_CALLOUT_BODY =
  "Create a key for your AI partner with the scopes they need, then finish setup on Connect your AI.";
export const MCP_CONNECT_PRESET_BUTTON = "Use AI editing preset (edit + publish)";
export const MCP_CONNECT_PRESET_BUTTON_HELPER =
  "Adds sites:write so your partner can edit site drafts and publish changes on your behalf.";
export const MCP_CONNECT_SECRET_NEXT_LABEL = "Continue to Connect your AI";
export const MCP_CONNECT_SECRET_NEXT_HINT =
  "After you store the key, add the MCP server URL in your assistant and sign in with OAuth or paste this bearer token.";

export const MCP_CONNECT_API_KEYS_LEDE =
  "Create keys to connect your own AI assistant or a partner's — they read your sites and save edits as drafts until you publish. Keys use your FindVirtualMe login.";

export const MCP_CONNECT_SECRET_WARNING =
  "This secret is shown once. Copy it now and store it somewhere safe. FindVirtualMe cannot show it again. Anyone with this key — including you when connecting your own AI assistant, or a partner — can use the scopes you selected, including sites:read and sites:write.";

export const MCP_CONNECT_EMPTY_KEYS_MESSAGE =
  "No API keys yet. Create one with sites:read (and sites:write if your partner will edit) so your assistant can work with your sites.";

export const MCP_CONNECT_SAMPLE_PROMPTS_INTRO =
  "After your partner connects, try these sample prompts in Grok, Claude, or ChatGPT — copy and adjust them for your site.";

/** Five prompts covering section edit, theme/design, readiness, publish, and version revert. */
export const MCP_CONNECT_SAMPLE_PROMPTS = [
  {
    id: "edit-section",
    label: "Create or edit a section",
    text: "Update my About section with two short paragraphs about what we offer and who we serve.",
  },
  {
    id: "theme-design",
    label: "Change theme or design",
    text: "Change my site design to a darker header, warmer accent color, and more spacing in the hero.",
  },
  {
    id: "readiness",
    label: "Check publish readiness",
    text: "Check whether my site is ready to publish and list anything still blocking go-live.",
  },
  {
    id: "publish",
    label: "Publish changes",
    text: "Publish my latest draft so visitors see the changes on my live site.",
  },
  {
    id: "revert-version",
    label: "Revert a version",
    text: "List my recent site versions and revert to the version from before yesterday's edits.",
  },
];

export const MCP_CONNECT_FOOTER_API_KEYS_LINK_TEXT = "API Keys";