"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  function load() {
    apiFetch("/api/orders").then((data) => setOrders(data.orders)).catch((cause) => setMessage(cause.message));
  }
  useEffect(load, []);

  async function cancel(order) {
    if (!window.confirm(`Cancel order ${order.orderNumber}?`)) return;
    try {
      await apiFetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  return (
    <DashboardShell role="CUSTOMER" title="My orders">
      {message && <p className="mb-5 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">{message}</p>}
      <div className="space-y-5">
        {orders.map((order) => (
          <section key={order.id} className="card p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600">{order.fulfillmentType}</p>
                <h2 className="mt-1 text-xl font-bold">Order #{order.orderNumber}</h2>
                <p className="text-sm text-stone-500">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-5 grid gap-4 border-y border-stone-200 py-5 sm:grid-cols-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm"><span>{item.quantity} × {item.name}</span><strong>₹{(Number(item.price) * item.quantity).toFixed(0)}</strong></div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between">
              <div><p className="text-sm text-stone-500">Payment: {order.payment?.method.replaceAll("_", " ")}</p><p className="text-lg font-bold">₹{Number(order.total).toFixed(2)}</p></div>
              {["PENDING", "CONFIRMED"].includes(order.status) && <button onClick={() => cancel(order)} className="btn-secondary text-red-600">Cancel order</button>}
            </div>
          </section>
        ))}
        {!orders.length && <div className="card p-12 text-center text-stone-500">No orders yet.</div>}
      </div>
    </DashboardShell>
  );
}
