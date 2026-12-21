"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch, saveSession } from "@/lib/client";

export default function ProfilePage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", postcode: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then(({ user }) => setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.customerProfile?.address || "",
        city: user.customerProfile?.city || "",
        postcode: user.customerProfile?.postcode || "",
      }))
      .catch((cause) => setMessage(cause.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    try {
      const data = await apiFetch("/api/users/me", { method: "PATCH", body: JSON.stringify(form) });
      saveSession(localStorage.getItem("dinedesk_token"), data.user);
      setMessage("Profile updated.");
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  return (
    <DashboardShell role="CUSTOMER" title="My profile">
      <form onSubmit={submit} className="card max-w-2xl p-6">
        <h2 className="text-xl font-bold">Personal information</h2>
        {message && <p className="mt-4 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">{message}</p>}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            ["name", "Full name", "text"],
            ["email", "Email", "email"],
            ["phone", "Phone", "tel"],
            ["address", "Address", "text"],
            ["city", "City", "text"],
            ["postcode", "Postcode", "text"],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="mb-2 block text-sm font-semibold">{label}</label>
              <input type={type} className="input" value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} disabled={key === "email"} />
            </div>
          ))}
        </div>
        <button className="btn-primary mt-6">Save changes</button>
      </form>
    </DashboardShell>
  );
}
