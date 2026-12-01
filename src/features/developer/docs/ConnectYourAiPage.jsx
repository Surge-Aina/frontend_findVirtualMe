import { Link } from "react-router-dom";
import CopyBlock from "./CopyBlock";
import { mcpEndpointUrl } from "../developerApi";
import { resolveBackendApi } from "@/config/backendApi";
import { isMcpSiteToolsEnabled } from "@/shared/config/mcpSiteTools";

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

  return (
    <section className="bg-white rounded-2xl shadow border border-gray-200 p-8 space-y-8">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-slate-800">Connect your AI</h1>
        <p className="text-sm text-slate-600">
          Use FindVirtualMe as a connector or MCP server in Grok, Claude, or ChatGPT so your assistant can work with your
          sites using the same account you use in the dashboard.
        </p>
      </div>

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
        . Custom domains are included at no extra charge — connect a domain from{" "}
        <Link className="text-blue-700 underline" to="/profile">
          your profile
        </Link>{" "}
        when you are ready.
      </p>
    </section>
  );
}