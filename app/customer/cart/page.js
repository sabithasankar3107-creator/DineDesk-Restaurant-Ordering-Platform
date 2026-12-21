"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/client";
import { Minus, Plus, Trash2 } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState({ items: [] });
  const [error, setError] = useState("");

  function load() {
    apiFetch("/api/cart").then((data) => setCart(data.cart)).catch((cause) => setError(cause.message));
  }

  useEffect(load, []);

  async function update(item, quantity) {
    if (quantity < 1) return;
    try {
      const data = await apiFetch("/api/cart", {
        method: "PATCH",
        body: JSON.stringify({ foodItemId: item.foodItemId, quantity }),
      });
      setCart(data.cart);
    } catch (cause) {
      setError(cause.message);
    }
  }

  async function remove(foodItemId) {
    try {
      const data = await apiFetch(`/api/cart?foodItemId=${foodItemId}`, { method: "DELETE" });
      setCart(data.cart);
    } catch (cause) {
      setError(cause.message);
    }
  }

  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.foodItem.price) * item.quantity, 0);

  return (
    <DashboardShell role="CUSTOMER" title="My cart">
      {error && <p className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      {!cart.items.length ? (
        <div className="card p-12 text-center">
          <p className="text-lg font-bold">Your cart is empty</p>
          <p className="mt-2 text-sm text-stone-500">Explore our menu and add something delicious.</p>
          <button onClick={() => router.push("/menu")} className="btn-primary mt-5">Browse menu</button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div key={item.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="h-24 w-24 overflow-hidden rounded-xl bg-stone-100">
                  {item.foodItem.imageUrl ? <img src={item.foodItem.imageUrl} alt="" className="h-full w-full object-cover" /> : "🍽️"}
                </div>
                <div className="flex-1">
                  <p className="font-bold">{item.foodItem.name}</p>
                  <p className="text-sm text-stone-500">₹{Number(item.foodItem.price).toFixed(0)} each</p>
                  <div className="mt-3 flex items-center gap-3">
                    <button onClick={() => update(item, item.quantity - 1)} className="icon-btn h-8 w-8"><Minus size={15} /></button>
                    <span className="font-bold">{item.quantity}</span>
                    <button onClick={() => update(item, item.quantity + 1)} className="icon-btn h-8 w-8"><Plus size={15} /></button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">₹{(Number(item.foodItem.price) * item.quantity).toFixed(0)}</p>
                  <button onClick={() => remove(item.foodItemId)} className="mt-3 text-red-600"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
          <aside className="card h-fit p-6">
            <h2 className="text-xl font-bold">Summary</h2>
            <div className="mt-5 flex justify-between text-sm"><span>Subtotal</span><strong>₹{subtotal.toFixed(2)}</strong></div>
            <div className="mt-3 flex justify-between border-t border-stone-200 pt-4 text-lg"><span>Total</span><strong>₹{subtotal.toFixed(2)}</strong></div>
            <Link href="/customer/checkout" className="btn-primary mt-6 w-full">Proceed to checkout</Link>
          </aside>
        </div>
      )}
    </DashboardShell>
  );
}
