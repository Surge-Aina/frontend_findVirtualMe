import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { sharedAdminCustomersApi } from "@/shared/api/sharedAdminCustomersApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";

const empty = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  notes: "",
  status: "active",
};

export default function BusinessAdminCustomerForm({ mode = "edit" }) {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const { activeAccountId } = useContext(AccountContext);
  const [form, setForm] = useState({ ...empty });
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);

  const moduleOn = isSharedAdminCustomersModuleEnabled();
  const teamsOn = isAccountTeamsEnabled();
  const isCreate = mode === "create" || customerId === "new";
  const listHref = businessAdminHref("customers");

  useEffect(() => {
    if (!moduleOn || !teamsOn || !activeAccountId || isCreate || !customerId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await sharedAdminCustomersApi.get(activeAccountId, customerId);
        if (!cancelled && res.data) {
          setForm({
            firstName: res.data.firstName || "",
            lastName: res.data.lastName || "",
            email: res.data.email || "",
            phone: res.data.phone || "",
            company: res.data.company || "",
            notes: res.data.notes || "",
            status: res.data.status || "active",
          });
        }
      } catch (error) {
        logApiError(error, "Error loading customer");
        toast.error("Could not load customer");
        navigate(listHref, { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, customerId, isCreate, listHref, moduleOn, navigate, teamsOn]);

  if (!moduleOn) {
    return null;
  }

  const onChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!activeAccountId || !form.firstName.trim()) {
      toast.error("First name is required");
      return;
    }
    setSaving(true);
    try {
      const body = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        notes: form.notes.trim(),
        status: form.status,
      };
      if (isCreate) {
        const res = await sharedAdminCustomersApi.create(activeAccountId, body);
        toast.success("Customer created");
        navigate(`${listHref}/${res.data.id}`, { replace: true });
      } else {
        await sharedAdminCustomersApi.update(activeAccountId, customerId, body);
        toast.success("Customer saved");
      }
    } catch (error) {
      logApiError(error, "Error saving customer");
      toast.error("Could not save customer");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!activeAccountId || isCreate || !window.confirm("Delete this customer?")) return;
    try {
      await sharedAdminCustomersApi.remove(activeAccountId, customerId);
      toast.success("Customer deleted");
      navigate(listHref, { replace: true });
    } catch (error) {
      logApiError(error, "Error deleting customer");
      toast.error("Could not delete customer");
    }
  };

  if (!teamsOn || !activeAccountId) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Select a workspace to {isCreate ? "create" : "edit"} customers.
        </p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-500">Loading…</p>
      </section>
    );
  }

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 max-w-xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">
          {isCreate ? "New customer" : "Edit customer"}
        </h2>
        <Link to={listHref} className="text-sm text-blue-600 hover:underline">
          Back to list
        </Link>
      </div>
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            <span className="font-medium text-slate-700 dark:text-neutral-300">First name *</span>
            <input
              required
              value={form.firstName}
              onChange={onChange("firstName")}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-slate-700 dark:text-neutral-300">Last name</span>
            <input
              value={form.lastName}
              onChange={onChange("lastName")}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Email</span>
          <input
            type="email"
            value={form.email}
            onChange={onChange("email")}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Phone</span>
          <input
            value={form.phone}
            onChange={onChange("phone")}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Company</span>
          <input
            value={form.company}
            onChange={onChange("company")}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Status</span>
          <select
            value={form.status}
            onChange={onChange("status")}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          >
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Notes</span>
          <textarea
            rows={3}
            value={form.notes}
            onChange={onChange("notes")}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          />
        </label>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          {!isCreate && (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg border border-red-300 text-red-700 px-4 py-2 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              Delete
            </button>
          )}
        </div>
      </form>
    </section>
  );
}