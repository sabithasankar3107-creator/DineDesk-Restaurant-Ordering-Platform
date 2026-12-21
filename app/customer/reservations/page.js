"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";

export default function ReservationsPage() {
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [form, setForm] = useState({ tableId: "", date: "", time: "19:00", guests: 2, specialRequest: "" });
  const [message, setMessage] = useState("");

  function load() {
    Promise.all([apiFetch("/api/tables"), apiFetch("/api/reservations")])
      .then(([tableData, reservationData]) => {
        setTables(tableData.tables);
        setReservations(reservationData.reservations);
      })
      .catch((cause) => setMessage(cause.message));
  }
  useEffect(load, []);

  async function submit(event) {
    event.preventDefault();
    try {
      await apiFetch("/api/reservations", { method: "POST", body: JSON.stringify(form) });
      setMessage("Reservation request submitted.");
      load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  async function cancel(item) {
    if (!window.confirm("Cancel this reservation?")) return;
    try {
      await apiFetch(`/api/reservations/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: "CANCELLED" }) });
      load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  return (
    <DashboardShell role="CUSTOMER" title="Table reservations">
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={submit} className="card p-6">
          <h2 className="text-xl font-bold">Reserve a table</h2>
          <label className="mb-2 mt-5 block text-sm font-semibold">Table</label>
          <select className="input" value={form.tableId} onChange={(event) => setForm({ ...form, tableId: event.target.value })} required>
            <option value="">Choose a table</option>
            {tables.map((table) => <option key={table.id} value={table.id}>Table {table.tableNumber} · {table.capacity} guests · {table.location}</option>)}
          </select>
          <label className="mb-2 mt-4 block text-sm font-semibold">Date</label>
          <input type="date" className="input" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
          <label className="mb-2 mt-4 block text-sm font-semibold">Time</label>
          <input type="time" className="input" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} required />
          <label className="mb-2 mt-4 block text-sm font-semibold">Guests</label>
          <input type="number" min="1" max="20" className="input" value={form.guests} onChange={(event) => setForm({ ...form, guests: Number(event.target.value) })} required />
          <textarea className="input mt-4 min-h-24" placeholder="Special request" value={form.specialRequest} onChange={(event) => setForm({ ...form, specialRequest: event.target.value })} />
          <button className="btn-primary mt-5 w-full">Submit request</button>
          {message && <p className="mt-4 text-sm font-semibold text-orange-700">{message}</p>}
        </form>
        <section className="card p-6 lg:col-span-2">
          <h2 className="text-xl font-bold">My reservations</h2>
          <div className="mt-5 space-y-4">
            {reservations.map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl bg-stone-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-bold">Table {item.table.tableNumber} · {item.guests} guests</p><p className="text-sm text-stone-500">{new Date(item.date).toLocaleDateString()} at {item.time}</p></div>
                <div className="flex items-center gap-3"><StatusBadge status={item.status} />{item.status !== "CANCELLED" && <button onClick={() => cancel(item)} className="text-sm font-bold text-red-600">Cancel</button>}</div>
              </div>
            ))}
            {!reservations.length && <p className="py-8 text-center text-stone-500">No reservations yet.</p>}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
