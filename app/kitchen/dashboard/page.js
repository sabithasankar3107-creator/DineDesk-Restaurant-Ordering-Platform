"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";
import { ChefHat, ClipboardList, Clock3 } from "lucide-react";

export default function KitchenDashboardPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/orders")
      .then(({ orders: data }) => setOrders(data))
      .catch((cause) => setError(cause.message));
  }, []);

  const active = orders.filter((order) => ["PENDING", "CONFIRMED", "PREPARING", "READY"].includes(order.status));

  return (
    <DashboardShell role="STAFF" title="Kitchen dashboard">
      {error && <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      <div className="grid gap-5 md:grid-cols-3">
        {[
          [ClipboardList, "Active orders", active.length],
          [Clock3, "Preparing", orders.filter((order) => order.status === "PREPARING").length],
          [ChefHat, "Ready", orders.filter((order) => order.status === "READY").length],
        ].map(([Icon, label, value]) => (
          <div key={label} className="card p-5">
            <Icon className="text-orange-600" />
            <p className="mt-4 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <section className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Kitchen queue</h2>
          <Link href="/kitchen/orders" className="text-sm font-bold text-orange-600">Manage orders</Link>
        </div>
        <div className="mt-5 space-y-3">
          {active.slice(0, 6).map((order) => (
            <div key={order.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
              <div><p className="font-bold">#{order.orderNumber}</p><p className="text-xs text-stone-500">{order.items.length} items</p></div>
              <StatusBadge status={order.status} />
            </div>
          ))}
          {!active.length && <p className="py-8 text-center text-stone-500">The kitchen queue is clear.</p>}
        </div>
      </section>
    </DashboardShell>
  );
}
