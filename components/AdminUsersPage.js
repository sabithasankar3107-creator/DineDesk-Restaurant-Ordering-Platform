"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/client";

export default function AdminUsersPage({ role }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", position: "Kitchen Staff" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const data = await apiFetch("/api/users");
      setUsers(data.users.filter((user) => user.role === role));
      setMessage("");
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/users")
      .then((data) => {
        if (!ignore) {
          setUsers(data.users.filter((user) => user.role === role));
          setMessage("");
        }
      })
      .catch((cause) => {
        if (!ignore) setMessage(cause.message);
      });
    return () => {
      ignore = true;
    };
  }, [role]);

  async function createStaff(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/api/users", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", email: "", password: "", position: "Kitchen Staff" });
      await load();
    } catch (cause) {
      setMessage(cause.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(user) {
    try {
      await apiFetch(`/api/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      await load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  return (
    <DashboardShell role="ADMIN" title={role === "STAFF" ? "Kitchen staff" : "Customers"}>
      {message && <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{message}</p>}
      {role === "STAFF" && (
        <form onSubmit={createStaff} className="card mb-6 p-6">
          <h2 className="text-xl font-bold">Create staff account</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["name", "Full name", "text"],
              ["email", "Email", "email"],
              ["password", "Temporary password", "password"],
              ["position", "Position", "text"],
            ].map(([key, label, type]) => (
              <div key={key}>
                <label className="mb-2 block text-sm font-semibold">{label}</label>
                <input
                  className="input"
                  type={type}
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                  required
                />
              </div>
            ))}
          </div>
          <button disabled={loading} className="btn-primary mt-5">{loading ? "Creating…" : "Create staff account"}</button>
        </form>
      )}
      <section className="table-wrap">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wider text-stone-500">
            <tr>
              <th className="px-5 py-4">Name</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Phone</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-stone-100 last:border-0">
                <td className="px-5 py-4 font-semibold">{user.name}</td>
                <td className="px-5 py-4">{user.email}</td>
                <td className="px-5 py-4">{user.phone || "—"}</td>
                <td className="px-5 py-4">{user.isActive ? "Active" : "Inactive"}</td>
                <td className="px-5 py-4">
                  <button onClick={() => toggleActive(user)} className="btn-secondary px-3 py-2">
                    {user.isActive ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && <p className="p-8 text-center text-stone-500">No users found.</p>}
      </section>
    </DashboardShell>
  );
}
