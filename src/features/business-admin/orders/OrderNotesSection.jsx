import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { logApiError } from "@/shared/api/safeLog";
import { canReadOrders, canUpdateOrders } from "./orderPermissions";
import { orderErrorMessage } from "./ordersMessages";

function formatWhen(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return String(value);
  }
}

function formatAuthor(note, currentUserId) {
  if (!note.createdBy) return "Team member";
  const uid = currentUserId ? String(currentUserId) : "";
  if (uid && String(note.createdBy) === uid) return "You";
  return `User ${String(note.createdBy).slice(-6)}`;
}

export default function OrderNotesSection({
  orgId,
  orderId,
  permissions,
  currentUserId,
  initialNotes = [],
}) {
  const mayRead = canReadOrders(permissions);
  const mayAdd = canUpdateOrders(permissions);
  const [notes, setNotes] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadNotes = useCallback(
    async ({ cursor, append } = {}) => {
      if (!orgId || !orderId || !mayRead) return;
      setLoading(true);
      setError("");
      try {
        const params = { limit: 25 };
        if (cursor) params.cursor = cursor;
        const res = await sharedAdminOrdersApi.listNotes(orgId, orderId, params);
        const items = Array.isArray(res.data?.items) ? res.data.items : [];
        setNotes((prev) => (append ? [...prev, ...items] : items));
        setNextCursor(res.data?.nextCursor || null);
      } catch (err) {
        logApiError(err, "Error loading order notes");
        setError(orderErrorMessage(err, "Could not load notes"));
      } finally {
        setLoading(false);
      }
    },
    [mayRead, orderId, orgId]
  );

  useEffect(() => {
    if (!mayRead || !orgId || !orderId) return;
    if (initialNotes.length > 0) setNotes(initialNotes);
    loadNotes();
  }, [initialNotes, loadNotes, mayRead, orderId, orgId]);

  if (!mayRead) return null;

  const onAdd = async (e) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || !mayAdd) return;
    setSaving(true);
    setError("");
    try {
      const res = await sharedAdminOrdersApi.createNote(orgId, orderId, { body: trimmed });
      setNotes((prev) => [res.data, ...prev]);
      setBody("");
      toast.success("Note added");
    } catch (err) {
      logApiError(err, "Error adding order note");
      toast.error(orderErrorMessage(err, "Could not add note"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 border-t border-slate-200 dark:border-neutral-700 pt-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-neutral-300 mb-2">Internal notes</h3>
      <p className="text-xs text-slate-500 mb-3">
        Notes stay available even when books are closed for this order.
      </p>
      {error ? (
        <p className="text-sm text-red-600 mb-2" role="alert">
          {error}
        </p>
      ) : null}
      {mayAdd ? (
        <form onSubmit={onAdd} className="mb-4 space-y-2">
          <label className="text-sm block">
            <span className="sr-only">Note</span>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              maxLength={2000}
              required
              placeholder="Add an internal note…"
              className="w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={saving || !body.trim()}
            className="rounded-lg bg-slate-800 text-white px-3 py-1.5 text-sm disabled:opacity-60"
          >
            {saving ? "Saving…" : "Add note"}
          </button>
        </form>
      ) : (
        <p className="text-xs text-slate-500 mb-4">You can view notes but not add them.</p>
      )}
      {loading && notes.length === 0 ? <p className="text-sm text-slate-500">Loading notes…</p> : null}
      <ul className="space-y-3 text-sm">
        {notes.map((note) => (
          <li
            key={note.id}
            className="rounded-lg border border-slate-100 dark:border-neutral-800 p-3 bg-slate-50/50 dark:bg-neutral-800/30"
          >
            <p className="text-slate-800 dark:text-neutral-200 whitespace-pre-wrap">{note.body}</p>
            <p className="text-xs text-slate-500 mt-1">
              {formatAuthor(note, currentUserId)} · {formatWhen(note.createdAt)}
            </p>
          </li>
        ))}
      </ul>
      {!loading && notes.length === 0 ? (
        <p className="text-sm text-slate-500">No notes yet.</p>
      ) : null}
      {nextCursor ? (
        <button
          type="button"
          className="mt-3 text-sm text-blue-600"
          disabled={loading}
          onClick={() => loadNotes({ cursor: nextCursor, append: true })}
        >
          {loading ? "Loading…" : "Load more notes"}
        </button>
      ) : null}
    </section>
  );
}