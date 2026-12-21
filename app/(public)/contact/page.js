"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/client";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("");

  async function submit(event) {
    event.preventDefault();
    setStatus("");
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", email: "", message: "" });
      setStatus("Your message has been sent.");
    } catch (cause) {
      setStatus(cause.message);
    }
  }

  return (
    <main className="page-shell">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-orange-600">Contact</p>
          <h1 className="section-title mt-3">We&apos;d love to hear from you.</h1>
          <p className="mt-5 text-stone-600">Questions, celebrations or special requests—our team is ready to help.</p>
          <div className="mt-8 space-y-4 text-stone-700">
            <p><strong>Phone:</strong> +91 22 5555 0123</p>
            <p><strong>Email:</strong> hello@dinedesk.test</p>
            <p><strong>Address:</strong> 14 Park Street, Mumbai</p>
            <p><strong>Hours:</strong> 11:00 AM – 11:30 PM</p>
          </div>
        </div>
        <form className="card space-y-4 p-6" onSubmit={submit}>
          <h2 className="text-xl font-bold">Send a message</h2>
          <input className="input" placeholder="Your name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <input className="input" type="email" placeholder="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <textarea className="input min-h-36" placeholder="How can we help?" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required />
          <button type="submit" className="btn-primary">Send message</button>
          {status && <p className="text-sm font-semibold text-orange-700">{status}</p>}
        </form>
      </div>
    </main>
  );
}
