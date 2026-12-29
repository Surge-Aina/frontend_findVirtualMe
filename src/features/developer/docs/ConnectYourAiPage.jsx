import { Link } from "react-router-dom";
import CopyBlock from "./CopyBlock";
import { mcpEndpointUrl } from "../developerApi";
import { resolveBackendApi } from "@/config/backendApi";
import { isMcpSiteToolsEnabled } from "@/shared/config/mcpSiteTools";
import { isMcpConnectOnboardingEnabled } from "@/shared/config/mcpConnectOnboarding";
import {
  MCP_CONNECT_FOOTER_API_KEYS_LINK_TEXT,
  MCP_CONNECT_SAMPLE_PROMPTS,
  MCP_CONNECT_SAMPLE_PROMPTS_INTRO,
} from "../mcpConnectOnboardingMessages";

const MCP_SERVER_URL =
  `${resolveBackendApi().replace(/\/$/, "")}/api/mcp`;

function ConnectorSteps({ name, steps }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-3">
      <h2 className="text-lg font-semibold text-slate-800">{name}</h2>
      <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}

export default function ConnectYourAiPage() {
  const endpoint = mcpEndpointUrl();
  const toolsEnabled = isMcpSiteToolsEnabled();
  const connectOnboarding = isMcpConnectOnboardingEnabled();

  return (
    <section className="bg-white rounded-2xl shadow border border-gray-200 p-8 space-y-8">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-slate-800">Connect your AI</h1>
        <p className="text-sm text-slate-600">
          Use FindVirtualMe as a connector or MCP server in Grok, Claude, or ChatGPT so your assistant can work with your
          sites using the same account you use in the dashboard.
        </p>
      </div>

      {connectOnboarding ? (
        <div className="space-y-3" data-testid="mcp-connect-onboarding-steps">
          <h2 className="text-lg font-semibold text-slate-800">Get connected</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
            <li>
              <Link className="text-blue-700 underline" to="/developer?mcp=1">
                Create an API key
              </Link>{" "}
              for your partner — read-only scopes are pre-selected; use the AI editing preset on that page if they need
              to edit and publish.
            </li>
            <li>Copy the secret once — it is not shown again.</li>
            <li>Add the server URL below in Grok, Claude, or ChatGPT and sign in with OAuth or your bearer key.</li>
          </ol>
          <p
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            data-testid="mcp-connect-oauth-first"
          >
            Prefer <strong>OAuth</strong> when your client supports it so you approve scopes in the browser instead of
            pasting a long-lived API key.
          </p>
          <p className="text-sm text-slate-600">
            Custom domains are included at no extra charge — connect one from{" "}
            <Link className="text-blue-700 underline" to="/profile?tab=Domain%20Management">
              Domain Management
            </Link>{" "}
            when your site is ready.
          </p>
        </div>
      ) : null}

      {connectOnboarding ? (
        <div className="space-y-3" data-testid="mcp-connect-sample-prompts">
          <h2 className="text-lg font-semibold text-slate-800">Sample prompts for your partner</h2>
          <p className="text-sm text-slate-700">{MCP_CONNECT_SAMPLE_PROMPTS_INTRO}</p>
          <div className="space-y-4">
            {MCP_CONNECT_SAMPLE_PROMPTS.map((prompt) => (
              <CopyBlock key={prompt.id} label={prompt.label} text={prompt.text} />
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">Server URL</h2>
        <p className="text-sm text-slate-600">
          Point the connector at this MCP endpoint (Streamable HTTP on the production API host):
        </p>
        <CopyBlock label="MCP server URL" text={endpoint || MCP_SERVER_URL} />
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">Sign in</h2>
        <p className="text-sm text-slate-700">
          Prefer <strong>OAuth</strong> when the client supports it — you sign in with your FindVirtualMe account and
          approve the scopes the connector needs. <strong>API keys</strong> are the alternative: create a key in{" "}
          <Link className="text-blue-700 underline" to="/developer">
            API Keys
          </Link>{" "}
          and send <span className="font-mono text-xs">Authorization: Bearer fvm_…</span> on MCP requests.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800">What you can connect today</h2>
        <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
          <li>List your sites and read published business profile data.</li>
          <li>Read leads and manage webhook subscriptions when your key has the right scopes.</li>
          <li>Use the same MCP endpoint in Grok, Claude, or ChatGPT custom connector settings.</li>
        </ul>
      </div>

      {toolsEnabled ? (
        <div className="space-y-3" data-testid="mcp-site-tools-section">
          <h2 className="text-lg font-semibold text-slate-800">Site tools (when enabled for your environment)</h2>
          <p className="text-sm text-slate-700">
            With <span className="font-mono text-xs">sites:write</span>, your AI can create a site, edit sections and
            settings, publish changes, and list or revert versions. Edits save as a <strong>draft</strong> until you
            publish from the dashboard.
          </p>
          <p className="text-sm text-slate-600">
            On the free tier you can run one portfolio and connect your own AI assistant. Paid tiers add
            FindVirtualMe&apos;s built-in AI portfolio builder inside the product — your connector still works on every
            tier.
          </p>
        </div>
      ) : null}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">Add the connector</h2>
        <ConnectorSteps
          name="Grok"
          steps={[
            "Open Grok settings and add a custom MCP or connector integration.",
            `Paste the server URL above (${endpoint || MCP_SERVER_URL}).`,
            "Sign in with OAuth when prompted, or paste an API key if the client only supports bearer auth.",
          ]}
        />
        <ConnectorSteps
          name="Claude"
          steps={[
            "In Claude desktop or claude.ai, open Connectors / MCP and add a remote server.",
            `Server URL: ${endpoint || MCP_SERVER_URL}.`,
            "Complete the OAuth flow to link your FindVirtualMe account (or use an API key with scopes you control).",
          ]}
        />
        <ConnectorSteps
          name="ChatGPT"
          steps={[
            "In ChatGPT developer or connector settings, create a custom MCP server.",
            `Set the URL to ${endpoint || MCP_SERVER_URL}.`,
            "Authenticate with OAuth or supply a scoped API key for automation.",
          ]}
        />
      </div>

      <p className="text-sm text-slate-600">
        API reference and tool list:{" "}
        <Link className="text-blue-700 underline" to="/developers/mcp">
          MCP server docs
        </Link>
        .
        {connectOnboarding ? (
          <>
            {" "}
            Manage keys in{" "}
            <Link className="text-blue-700 underline" to="/developer?mcp=1">
              {MCP_CONNECT_FOOTER_API_KEYS_LINK_TEXT}
            </Link>
            .
          </>
        ) : (
          <>
            {" "}
            Custom domains are included at no extra charge — connect a domain from{" "}
            <Link className="text-blue-700 underline" to="/profile">
              your profile
            </Link>{" "}
            when you are ready.
          </>
        )}
      </p>
    </section>
  );
}