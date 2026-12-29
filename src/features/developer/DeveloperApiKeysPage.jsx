import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "@/shared/context/AuthContext";
import ConfirmActionModal from "./ConfirmActionModal";
import DeveloperPage from "./DeveloperPage";
import SecretRevealModal from "./SecretRevealModal";
import {
  API_KEY_SCOPES,
  apiErrorMessage,
  createApiKey,
  formatKeyIdentifier,
  formatWhen,
  listApiKeys,
  logApiFailure,
  publicDocsUrl,
  publicOpenApiUrl,
  revokeApiKey,
  rotateApiKey,
} from "./developerApi";
import {
  isMcpConnectOnboardingEnabled,
  MCP_CONNECT_EDITING_PRESET_SCOPES,
  MCP_CONNECT_READ_ONLY_SCOPES,
  MCP_CONNECT_SUGGESTED_KEY_NAME,
} from "@/shared/config/mcpConnectOnboarding";
import {
  MCP_CONNECT_KEYS_CALLOUT_BODY,
  MCP_CONNECT_KEYS_CALLOUT_TITLE,
  MCP_CONNECT_PRESET_BUTTON,
  MCP_CONNECT_PRESET_BUTTON_HELPER,
  MCP_CONNECT_SECRET_NEXT_HINT,
  MCP_CONNECT_SECRET_NEXT_LABEL,
  MCP_CONNECT_API_KEYS_LEDE,
  MCP_CONNECT_SECRET_WARNING,
  MCP_CONNECT_EMPTY_KEYS_MESSAGE,
} from "./mcpConnectOnboardingMessages";

const LEGACY_SECRET_WARNING =
  "This secret is shown once. Copy it now and store it somewhere safe. FindVirtualMe cannot show it again. Anyone with this key can read the scopes you selected.";

const LEGACY_API_KEYS_LEDE =
  "Create keys for partners that read your sites and published business profile. Keys use your FindVirtualMe login.";

const LEGACY_EMPTY_KEYS_MESSAGE =
  "No API keys yet. Create one to let a partner read your sites and business profile.";

function keyLabel(key) {
  return key?.name || "Untitled key";
}

function keyAccessibleRef(key) {
  const name = keyLabel(key);
  const suffix = key?.last4 || key?.suffix;
  if (suffix) return `${name} (…${suffix})`;
  return name;
}

function isFocusableElement(element) {
  return (
    element instanceof HTMLElement &&
    element.isConnected &&
    !element.disabled &&
    !element.hasAttribute("disabled") &&
    element.getAttribute("aria-hidden") !== "true"
  );
}

function findRotateFocusButton(keyId) {
  if (!keyId) return null;
  const button = document.querySelector(`button[data-return-focus-key-id="${keyId}"]`);
  return isFocusableElement(button) ? button : null;
}

export default function DeveloperApiKeysPage() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const connectOnboarding = isMcpConnectOnboardingEnabled();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState(["sites:read", "profile:read"]);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [revealed, setRevealed] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const createInFlightRef = useRef(false);
  const returnFocusRef = useRef(null);
  const returnFocusKeyIdRef = useRef("");
  const pendingFocusRestoreRef = useRef(false);
  const nameInputRef = useRef(null);
  const createButtonRef = useRef(null);

  const captureReturnFocus = () => {
    const active = document.activeElement;
    returnFocusRef.current = active instanceof HTMLElement ? active : null;
  };

  const pickConnectOnboardingFocusTarget = useCallback(() => {
    const saved = returnFocusRef.current;
    if (isFocusableElement(saved)) {
      const savedRotateKey = saved.getAttribute?.("data-return-focus-key-id");
      const waitingForList =
        loading && savedRotateKey && savedRotateKey === returnFocusKeyIdRef.current;
      if (!waitingForList) return saved;
    }

    const rotateTarget = findRotateFocusButton(returnFocusKeyIdRef.current);
    if (rotateTarget) return rotateTarget;

    if (isFocusableElement(createButtonRef.current)) return createButtonRef.current;
    if (isFocusableElement(nameInputRef.current)) return nameInputRef.current;

    return null;
  }, [loading]);

  const resolveConnectOnboardingRestoreFocus = useCallback(() => {
    if (!connectOnboarding) return null;

    const keyId = returnFocusKeyIdRef.current;
    const rotateReady = keyId ? findRotateFocusButton(keyId) : null;
    const target = pickConnectOnboardingFocusTarget();

    if (keyId && !rotateReady && (loading || creating)) {
      pendingFocusRestoreRef.current = true;
      if (target) return target;
      return null;
    }

    if (target) return target;
    pendingFocusRestoreRef.current = true;
    return null;
  }, [connectOnboarding, loading, creating, pickConnectOnboardingFocusTarget]);

  useEffect(() => {
    if (!connectOnboarding || revealed || loading || creating) return;
    if (!pendingFocusRestoreRef.current) return;

    const target = pickConnectOnboardingFocusTarget();
    if (!target) return;

    pendingFocusRestoreRef.current = false;
    target.focus();
  }, [connectOnboarding, revealed, loading, creating, keys, pickConnectOnboardingFocusTarget]);

  useEffect(() => {
    if (!token) navigate("/");
  }, [token, navigate]);

  const loadKeys = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listApiKeys();
      setKeys(data);
    } catch (err) {
      logApiFailure("api_keys_list_failed", err);
      toast.error(apiErrorMessage(err, "Could not load API keys."));
      setKeys([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    loadKeys();
  }, [token, loadKeys]);

  useEffect(() => {
    if (!connectOnboarding || searchParams.get("mcp") !== "1") return;
    setName(MCP_CONNECT_SUGGESTED_KEY_NAME);
    setScopes([...MCP_CONNECT_READ_ONLY_SCOPES]);
  }, [connectOnboarding, searchParams]);

  const applyMcpPresets = () => {
    setName(MCP_CONNECT_SUGGESTED_KEY_NAME);
    setScopes([...MCP_CONNECT_EDITING_PRESET_SCOPES]);
    setFormError("");
  };

  const toggleScope = (id) => {
    setScopes((current) => (current.includes(id) ? current.filter((scope) => scope !== id) : [...current, id]));
    setFormError("");
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (createInFlightRef.current) return;
    const orderedScopes = API_KEY_SCOPES.map((scope) => scope.id).filter((id) => scopes.includes(id));
    if (orderedScopes.length === 0) {
      setFormError("Select at least one scope.");
      return;
    }
    captureReturnFocus();
    createInFlightRef.current = true;
    setCreating(true);
    setFormError("");
    try {
      const result = await createApiKey({ name, scopes: orderedScopes });
      if (!result?.secret) {
        toast.error("The server did not return a new key.");
        return;
      }
      const createdKey = result?.data && typeof result.data === "object" ? result.data : result;
      returnFocusKeyIdRef.current = createdKey?.id || "";
      setRevealed({
        title: "Copy your API key",
        secret: result.secret,
        note: connectOnboarding ? MCP_CONNECT_SECRET_NEXT_HINT : result.note || "",
        connectOnboarding,
      });
      setName("");
      await loadKeys();
    } catch (err) {
      logApiFailure("api_keys_create_failed", err);
      setFormError(apiErrorMessage(err, "Could not create the API key."));
    } finally {
      createInFlightRef.current = false;
      setCreating(false);
    }
  };

  const askRevoke = (key) => {
    setConfirm({
      title: "Revoke API key",
      body: `Revoke “${keyLabel(key)}”? Partners using it lose access immediately.`,
      confirmLabel: "Revoke key",
      action: async () => {
        try {
          await revokeApiKey(key.id);
          toast.success("API key revoked.");
          await loadKeys();
        } catch (err) {
          logApiFailure("api_keys_revoke_failed", err);
          throw new Error(apiErrorMessage(err, "Could not revoke the API key."));
        }
      },
    });
  };

  const askRotate = (key) => {
    setConfirm({
      title: "Rotate API key",
      body: `Rotate “${keyLabel(key)}”? The current key stops working immediately. The new secret is shown once.`,
      confirmLabel: "Rotate key",
      action: async () => {
        try {
          const result = await rotateApiKey(key.id);
          if (!result?.secret) {
            throw new Error("The server did not return a new key.");
          }
          returnFocusKeyIdRef.current = key.id;
          setRevealed({
            title: "Copy your new API key",
            secret: result.secret,
            note: connectOnboarding ? MCP_CONNECT_SECRET_NEXT_HINT : result.note || "",
            connectOnboarding,
          });
          if (connectOnboarding) {
            void loadKeys();
          } else {
            await loadKeys();
          }
        } catch (err) {
          if (err?.message && !err?.response) throw err;
          logApiFailure("api_keys_rotate_failed", err);
          throw new Error(apiErrorMessage(err, "Could not rotate the API key."));
        }
      },
    });
  };

  if (!token) return null;

  const secretWarning = connectOnboarding ? MCP_CONNECT_SECRET_WARNING : LEGACY_SECRET_WARNING;
  const pageLede = connectOnboarding ? MCP_CONNECT_API_KEYS_LEDE : LEGACY_API_KEYS_LEDE;
  const emptyKeysMessage = connectOnboarding ? MCP_CONNECT_EMPTY_KEYS_MESSAGE : LEGACY_EMPTY_KEYS_MESSAGE;

  return (
    <DeveloperPage
      title="API Keys"
      lede={pageLede}
      active="keys"
      actions={
        <>
          <a
            href={publicDocsUrl()}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition text-sm"
          >
            API docs
          </a>
          <a
            href={publicOpenApiUrl()}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition text-sm"
          >
            OpenAPI
          </a>
        </>
      }
    >
      {connectOnboarding ? (
        <section
          className="rounded-2xl border border-blue-200 bg-blue-50 p-6 space-y-2"
          data-testid="mcp-connect-onboarding-keys-callout"
        >
          <h2 className="text-lg font-semibold text-slate-800">{MCP_CONNECT_KEYS_CALLOUT_TITLE}</h2>
          <p className="text-sm text-slate-700">{MCP_CONNECT_KEYS_CALLOUT_BODY}</p>
          <Link className="text-sm text-blue-700 underline" to="/developers/connect-ai">
            Open Connect your AI
          </Link>
        </section>
      ) : null}
      <section className="bg-white rounded-2xl shadow border border-gray-200 p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Create a key</h2>
        <p className="text-gray-600 text-sm mb-6">
          The full secret is returned once. Choose the scopes this key needs.
        </p>
        {connectOnboarding ? (
          <div className="mb-6 space-y-2">
            <button
              type="button"
              onClick={applyMcpPresets}
              className="px-4 py-2 rounded-lg border border-blue-300 text-blue-800 bg-blue-50 hover:bg-blue-100 transition text-sm font-medium"
            >
              {MCP_CONNECT_PRESET_BUTTON}
            </button>
            <p className="text-sm text-gray-600">{MCP_CONNECT_PRESET_BUTTON_HELPER}</p>
          </div>
        ) : null}
        <form className="space-y-6" onSubmit={handleCreate}>
          <div>
            <label htmlFor="api-key-name" className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              ref={nameInputRef}
              id="api-key-name"
              name="name"
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Partner key"
              className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <fieldset>
            <legend className="block text-sm font-medium text-gray-700 mb-2">Scopes</legend>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {API_KEY_SCOPES.map((scope) => (
                <label
                  key={scope.id}
                  className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={scopes.includes(scope.id)}
                    onChange={() => toggleScope(scope.id)}
                  />
                  <span>
                    <span className="block text-sm font-medium text-gray-900">{scope.label}</span>
                    <span className="block text-sm text-gray-600">{scope.description}</span>
                    <span className="block text-xs text-gray-500 mt-1">{scope.id}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {formError ? (
            <p
              className="text-red-500 text-sm"
              role={connectOnboarding ? "alert" : undefined}
              data-testid={connectOnboarding ? "api-key-form-error" : undefined}
            >
              {formError}
            </p>
          ) : null}
          <div className="flex justify-end">
            <button
              ref={createButtonRef}
              type="submit"
              disabled={creating}
              className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {creating ? "Creating..." : "Create key"}
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-800">Your keys</h2>
        {loading ? (
          <div className="bg-white rounded-xl shadow-md p-6 text-slate-500">Loading...</div>
        ) : keys.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-6 text-slate-600">{emptyKeysMessage}</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {keys.map((key) => {
              const revoked = Boolean(key.revokedAt);
              return (
                <article key={key.id} className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-slate-800">{keyLabel(key)}</h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            revoked ? "bg-gray-100 text-gray-800" : "bg-green-100 text-green-800"
                          }`}
                        >
                          {revoked ? "Revoked" : "Active"}
                        </span>
                      </div>
                      <div className="font-mono text-sm text-slate-600 break-all">{formatKeyIdentifier(key)}</div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {(key.scopes || []).map((scope) => (
                          <span key={scope} className="text-xs bg-slate-600 text-white rounded-2xl px-2 py-1">
                            {scope}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 text-xs text-slate-400 space-y-1">
                        <div>Created {formatWhen(key.createdAt, "—")}</div>
                        <div>Last used {formatWhen(key.lastUsedAt, "Never")}</div>
                      </div>
                    </div>
                    {revoked ? null : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          data-return-focus-key-id={connectOnboarding ? key.id : undefined}
                          onClick={() => {
                            captureReturnFocus();
                            askRotate(key);
                          }}
                          className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
                          aria-label={
                            connectOnboarding ? `Rotate API key ${keyAccessibleRef(key)}` : undefined
                          }
                        >
                          Rotate
                        </button>
                        <button
                          type="button"
                          onClick={() => askRevoke(key)}
                          className="px-4 py-2 rounded bg-gray-400 text-white hover:bg-red-500 transition-colors duration-300"
                          aria-label={
                            connectOnboarding ? `Revoke API key ${keyAccessibleRef(key)}` : undefined
                          }
                        >
                          Revoke
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {revealed ? (
        <SecretRevealModal
          title={revealed.title}
          warning={secretWarning}
          secret={revealed.secret}
          note={revealed.note}
          connectOnboardingA11y={Boolean(revealed.connectOnboarding)}
          nextStepHref={revealed.connectOnboarding ? "/developers/connect-ai" : ""}
          nextStepLabel={revealed.connectOnboarding ? MCP_CONNECT_SECRET_NEXT_LABEL : ""}
          restoreFocusRef={revealed.connectOnboarding ? returnFocusRef : undefined}
          resolveRestoreFocus={revealed.connectOnboarding ? resolveConnectOnboardingRestoreFocus : undefined}
          onClose={() => setRevealed(null)}
        />
      ) : null}
      {confirm ? (
        <ConfirmActionModal
          title={confirm.title}
          body={confirm.body}
          confirmLabel={confirm.confirmLabel}
          onConfirm={confirm.action}
          onClose={() => setConfirm(null)}
        />
      ) : null}
    </DeveloperPage>
  );
}
