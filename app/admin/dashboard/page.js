"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";
import { ClipboardList, ShoppingBag, Table2, UtensilsCrossed, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/analytics")
      .then(setData)
      .catch((cause) => setError(cause.message));
  }, []);

  if (!data) {
    return (
      <DashboardShell role="ADMIN" title="Dashboard">
        <p className="text-stone-500">{error || "Loading analytics…"}</p>
      </DashboardShell>
    );
  }

  const chartData = data.orderStatuses.map((item) => ({
    status: item.status.replaceAll("_", " "),
    count: item._count.status,
  }));

  return (
    <DashboardShell role="ADMIN" title="Dashboard">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Orders" value={data.stats.totalOrders} icon={ShoppingBag} />
        <StatCard label="Customers" value={data.stats.totalCustomers} icon={Users} tone="blue" />
        <StatCard label="Menu items" value={data.stats.totalFoodItems} icon={UtensilsCrossed} tone="green" />
        <StatCard label="Reservations" value={data.stats.totalReservations} icon={Table2} tone="purple" />
        <StatCard label="Revenue" value={`₹${data.stats.totalRevenue.toFixed(0)}`} icon={ClipboardList} tone="orange" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-xl font-bold">Order status</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#ea580c" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card p-6">
          <h2 className="text-xl font-bold">Popular dishes</h2>
          <div className="mt-5 space-y-3">
            {data.popularItems.map((item) => (
              <div key={item.foodItemId} className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
                <span className="font-semibold">{item.name}</span>
                <strong>{item._sum.quantity} sold</strong>
              </div>
            ))}
            {!data.popularItems.length && <p className="py-8 text-center text-stone-500">No sales yet.</p>}
          </div>
        </section>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-xl font-bold">Recent orders</h2>
          <div className="mt-5 space-y-3">
            {data.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
                <div><p className="font-bold">#{order.orderNumber}</p><p className="text-xs text-stone-500">{order.customer.name}</p></div>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        </section>
        <section className="card p-6">
          <h2 className="text-xl font-bold">Recent reservations</h2>
          <div className="mt-5 space-y-3">
            {data.recentReservations.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl bg-stone-50 p-4">
                <div><p className="font-bold">{item.customer.name}</p><p className="text-xs text-stone-500">Table {item.table.tableNumber} · {item.time}</p></div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
