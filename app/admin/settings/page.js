"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/client";

const initial = {
  name: "",
  phone: "",
  email: "",
  address: "",
  openingHours: "",
  deliveryFee: 0,
  minimumOrder: 0,
};

export default function AdminSettingsPage() {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch("/api/settings")
      .then(({ settings }) => setForm({ ...initial, ...settings }))
      .catch((cause) => setMessage(cause.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/api/settings", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setMessage("Settings saved.");
    } catch (cause) {
      setMessage(cause.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell role="ADMIN" title="Settings">
      <form onSubmit={submit} className="card max-w-3xl p-6">
        <h2 className="text-xl font-bold">Restaurant settings</h2>
        {message && <p className="mt-4 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">{message}</p>}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            ["name", "Restaurant name", "text"],
            ["phone", "Phone", "tel"],
            ["email", "Email", "email"],
            ["address", "Address", "text"],
            ["openingHours", "Opening hours", "text"],
            ["deliveryFee", "Delivery fee", "number"],
            ["minimumOrder", "Minimum order", "number"],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="mb-2 block text-sm font-semibold">{label}</label>
              <input
                className="input"
                type={type}
                value={form[key] ?? ""}
                onChange={(event) => setForm({ ...form, [key]: type === "number" ? Number(event.target.value) : event.target.value })}
                required={key === "name"}
              />
            </div>
          ))}
        </div>
        <button disabled={loading} className="btn-primary mt-6">{loading ? "Saving…" : "Save settings"}</button>
      </form>
    </DashboardShell>
  );
}
