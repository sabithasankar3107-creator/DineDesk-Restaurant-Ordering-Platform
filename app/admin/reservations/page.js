"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const data = await apiFetch("/api/reservations");
      setReservations(data.reservations);
      setMessage("");
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/reservations")
      .then((data) => {
        if (!ignore) {
          setReservations(data.reservations);
          setMessage("");
        }
      })
      .catch((cause) => {
        if (!ignore) setMessage(cause.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function update(item, status) {
    try {
      await apiFetch(`/api/reservations/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  return (
    <DashboardShell role="ADMIN" title="Reservations">
      {message && <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{message}</p>}
      <div className="space-y-4">
        {reservations.map((item) => (
          <section key={item.id} className="card p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold">{item.customer.name} · {item.guests} guests</h2>
                <p className="mt-1 text-sm text-stone-500">{item.customer.email} · Table {item.table.tableNumber}</p>
                <p className="mt-1 text-sm text-stone-500">{new Date(item.date).toLocaleDateString()} at {item.time}</p>
                {item.specialRequest && <p className="mt-3 text-sm">Request: {item.specialRequest}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={item.status} />
                {item.status === "PENDING" && (
                  <>
                    <button onClick={() => update(item, "APPROVED")} className="btn-primary px-3 py-2">Approve</button>
                    <button onClick={() => update(item, "REJECTED")} className="btn-secondary px-3 py-2">Reject</button>
                  </>
                )}
                {item.status !== "CANCELLED" && (
                  <button onClick={() => update(item, "CANCELLED")} className="text-sm font-bold text-red-600">Cancel</button>
                )}
              </div>
            </div>
          </section>
        ))}
        {!reservations.length && <div className="card p-12 text-center text-stone-500">No reservations found.</div>}
      </div>
    </DashboardShell>
  );
}
