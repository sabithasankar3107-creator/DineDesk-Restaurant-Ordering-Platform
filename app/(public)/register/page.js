"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, saveSession } from "@/lib/client";
import { ChefHat } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      saveSession(data.token, data.user);
      router.push("/customer/dashboard");
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[calc(100vh-76px)] place-items-center px-5 py-12">
      <form onSubmit={submit} className="card w-full max-w-md p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-600 text-white"><ChefHat /></span>
          <div><h1 className="text-2xl font-bold">Create account</h1><p className="text-sm text-stone-500">Start ordering with DineDesk</p></div>
        </div>
        {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
        {[
          ["name", "Full name", "text"],
          ["email", "Email", "email"],
          ["phone", "Phone (optional)", "tel"],
          ["password", "Password (8+ characters)", "password"],
        ].map(([key, label, type]) => (
          <div key={key} className="mt-4">
            <label className="mb-2 block text-sm font-semibold">{label}</label>
            <input className="input" type={type} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} required={key !== "phone"} />
          </div>
        ))}
        <button disabled={loading} className="btn-primary mt-6 w-full">{loading ? "Creating account…" : "Create account"}</button>
        <p className="mt-5 text-center text-sm text-stone-500">Already registered? <Link href="/login" className="font-bold text-orange-600">Sign in</Link></p>
      </form>
    </main>
  );
}
