"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";
import { ClipboardList, ShoppingBag, Table2 } from "lucide-react";

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiFetch("/api/orders"), apiFetch("/api/reservations")])
      .then(([orderData, reservationData]) => {
        setOrders(orderData.orders);
        setReservations(reservationData.reservations);
      })
      .catch((cause) => setError(cause.message));
  }, []);

  return (
    <DashboardShell role="CUSTOMER" title="My dashboard">
      {error && <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      <div className="grid gap-5 md:grid-cols-3">
        {[
          [ShoppingBag, "Active orders", orders.filter((o) => !["DELIVERED", "CANCELLED"].includes(o.status)).length, "/customer/orders"],
          [ClipboardList, "Total orders", orders.length, "/customer/orders"],
          [Table2, "Reservations", reservations.length, "/customer/reservations"],
        ].map(([Icon, label, value, href]) => (
          <Link key={label} href={href} className="card p-5 transition hover:-translate-y-1 hover:shadow-md">
            <Icon className="text-orange-600" />
            <p className="mt-4 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Recent orders</h2><Link href="/customer/orders" className="text-sm font-bold text-orange-600">View all</Link></div>
          <div className="mt-5 space-y-3">
            {orders.slice(0, 4).map((order) => (
              <div key={order.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
                <div><p className="font-bold">#{order.orderNumber}</p><p className="text-xs text-stone-500">₹{Number(order.total).toFixed(2)}</p></div>
                <StatusBadge status={order.status} />
              </div>
            ))}
            {!orders.length && <p className="py-6 text-center text-sm text-stone-500">No orders yet. <Link className="font-bold text-orange-600" href="/menu">Explore menu</Link></p>}
          </div>
        </section>
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Reservations</h2><Link href="/customer/reservations" className="text-sm font-bold text-orange-600">Manage</Link></div>
          <div className="mt-5 space-y-3">
            {reservations.slice(0, 4).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
                <div><p className="font-bold">Table {item.table.tableNumber}</p><p className="text-xs text-stone-500">{new Date(item.date).toLocaleDateString()} · {item.time}</p></div>
                <StatusBadge status={item.status} />
              </div>
            ))}
            {!reservations.length && <p className="py-6 text-center text-sm text-stone-500">No reservations yet.</p>}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
