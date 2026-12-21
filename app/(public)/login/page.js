"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, saveSession } from "@/lib/client";
import { ChefHat } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      saveSession(data.token, data.user);
      router.push(data.user.role === "ADMIN" ? "/admin/dashboard" : data.user.role === "STAFF" ? "/kitchen/dashboard" : "/customer/dashboard");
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
          <div><h1 className="text-2xl font-bold">Welcome back</h1><p className="text-sm text-stone-500">Sign in to DineDesk</p></div>
        </div>
        {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
        <label className="mb-2 block text-sm font-semibold">Email</label>
        <input className="input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <label className="mb-2 mt-4 block text-sm font-semibold">Password</label>
        <input className="input" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        <button disabled={loading} className="btn-primary mt-6 w-full">{loading ? "Signing in…" : "Sign in"}</button>
        <p className="mt-5 text-center text-sm text-stone-500">New to DineDesk? <Link href="/register" className="font-bold text-orange-600">Create account</Link></p>
      </form>
    </main>
  );
}
