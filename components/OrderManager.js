"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/client";

const statuses = ["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

export default function OrderManager({ role, title }) {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const data = await apiFetch("/api/orders");
      setOrders(data.orders);
      setMessage("");
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/orders")
      .then((data) => {
        if (!ignore) {
          setOrders(data.orders);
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

  async function updateStatus(order, status) {
    try {
      await apiFetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (cause) {
      setMessage(cause.message);
    }
  }

  return (
    <DashboardShell role={role} title={title}>
      {message && <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{message}</p>}
      <div className="space-y-5">
        {orders.map((order) => (
          <section key={order.id} className="card p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600">{order.fulfillmentType}</p>
                <h2 className="mt-1 text-xl font-bold">Order #{order.orderNumber}</h2>
                <p className="text-sm text-stone-500">{order.customer?.name} · {new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={order.status} />
                <select
                  className="input w-auto"
                  value={order.status}
                  onChange={(event) => updateStatus(order, event.target.value)}
                >
                  {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5 grid gap-3 border-t border-stone-200 pt-5 md:grid-cols-2">
              {order.items.map((item) => (
                <div key={item.id} className="rounded-xl bg-stone-50 px-4 py-3 text-sm">
                  <strong>{item.quantity} × {item.name}</strong>
                  <span className="float-right">₹{(Number(item.price) * item.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-lg font-bold">Total ₹{Number(order.total).toFixed(2)}</p>
          </section>
        ))}
        {!orders.length && <div className="card p-12 text-center text-stone-500">No orders to manage.</div>}
      </div>
    </DashboardShell>
  );
}
