"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/client";
import { Pencil, Plus, Trash2 } from "lucide-react";

export default function AdminCrudPage({
  title,
  endpoint,
  listKey,
  fields,
  initial,
  columns,
  itemName,
  related,
  transform,
}) {
  const [items, setItems] = useState([]);
  const [relatedItems, setRelatedItems] = useState([]);
  const [form, setForm] = useState(initial);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const requests = [apiFetch(endpoint)];
      if (related) requests.push(apiFetch(related.endpoint));
      const responses = await Promise.all(requests);
      setItems(responses[0][listKey] || []);
      if (related) setRelatedItems(responses[1][related.key] || []);
      setMessage("");
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  useEffect(() => {
    let ignore = false;
    const requests = [apiFetch(endpoint)];
    if (related) requests.push(apiFetch(related.endpoint));
    Promise.all(requests)
      .then((responses) => {
        if (ignore) return;
        setItems(responses[0][listKey] || []);
        if (related) setRelatedItems(responses[1][related.key] || []);
        setMessage("");
      })
      .catch((cause) => {
        if (!ignore) setMessage(cause.message);
      });
    return () => {
      ignore = true;
    };
  }, [endpoint, listKey, related]);

  function edit(item) {
    setEditing(item);
    setForm(
      fields.reduce(
        (next, field) => ({
          ...next,
          [field.key]: item[field.key] ?? initial[field.key] ?? "",
        }),
        {}
      )
    );
  }

  function reset() {
    setEditing(null);
    setForm(initial);
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const payload = transform ? transform(form) : form;
      await apiFetch(editing ? `${endpoint}/${editing.id}` : endpoint, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      reset();
      await load();
    } catch (cause) {
      setMessage(cause.message);
    } finally {
      setLoading(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete this ${itemName}?`)) return;
    try {
      await apiFetch(`${endpoint}/${item.id}`, { method: "DELETE" });
      await load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  function change(field, event) {
    const value =
      field.type === "checkbox"
        ? event.target.checked
        : field.type === "number"
          ? Number(event.target.value)
          : event.target.value;
    setForm({ ...form, [field.key]: value });
  }

  return (
    <DashboardShell role="ADMIN" title={title}>
      {message && (
        <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {message}
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-3">
        <form onSubmit={submit} className="card h-fit p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{editing ? `Edit ${itemName}` : `Add ${itemName}`}</h2>
            {editing && (
              <button type="button" onClick={reset} className="text-sm font-bold text-stone-500">
                Cancel
              </button>
            )}
          </div>
          <div className="mt-5 space-y-4">
            {fields.map((field) =>
              field.type === "checkbox" ? (
                <label key={field.key} className="flex items-center gap-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(form[field.key])}
                    onChange={(event) => change(field, event)}
                  />
                  {field.label}
                </label>
              ) : (
                <div key={field.key}>
                  <label className="mb-2 block text-sm font-semibold">{field.label}</label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="input min-h-24"
                      value={form[field.key] ?? ""}
                      onChange={(event) => change(field, event)}
                      required={field.required}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className="input"
                      value={form[field.key] ?? ""}
                      onChange={(event) => change(field, event)}
                      required={field.required}
                    >
                      <option value="">Choose {field.label.toLowerCase()}</option>
                      {relatedItems.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option[field.optionLabel]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="input"
                      type={field.type || "text"}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={form[field.key] ?? ""}
                      onChange={(event) => change(field, event)}
                      required={field.required}
                    />
                  )}
                </div>
              )
            )}
          </div>
          <button disabled={loading} className="btn-primary mt-6 w-full">
            <Plus size={18} /> {loading ? "Saving…" : editing ? "Save changes" : `Add ${itemName}`}
          </button>
        </form>
        <section className="table-wrap xl:col-span-2">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
              <tr>
                {columns.map((column) => (
                  <th key={column.label} className="px-5 py-4">{column.label}</th>
                ))}
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-stone-100 last:border-0">
                  {columns.map((column) => (
                    <td key={column.label} className="px-5 py-4">
                      {column.render(item)}
                    </td>
                  ))}
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => edit(item)} className="icon-btn h-9 w-9" aria-label={`Edit ${itemName}`}>
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => remove(item)} className="icon-btn h-9 w-9 text-red-600" aria-label={`Delete ${itemName}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!items.length && <p className="p-8 text-center text-stone-500">No {itemName}s found.</p>}
        </section>
      </div>
    </DashboardShell>
  );
}
