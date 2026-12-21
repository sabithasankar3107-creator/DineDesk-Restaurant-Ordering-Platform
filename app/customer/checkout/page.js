"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { apiFetch } from "@/lib/client";

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState({ items: [] });
  const [settings, setSettings] = useState({});
  const [form, setForm] = useState({
    fulfillmentType: "DELIVERY",
    deliveryAddress: "",
    paymentMethod: "CASH_ON_DELIVERY",
    notes: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([apiFetch("/api/cart"), apiFetch("/api/settings")])
      .then(([cartData, settingsData]) => {
        setCart(cartData.cart);
        setSettings(settingsData.settings || {});
      })
      .catch((cause) => setError(cause.message));
  }, []);

  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.foodItem.price) * item.quantity, 0);
  const deliveryFee = form.fulfillmentType === "DELIVERY" ? Number(settings.deliveryFee || 0) : 0;

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify(form),
      });
      router.push("/customer/orders");
    } catch (cause) {
      setError(cause.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell role="CUSTOMER" title="Checkout">
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
          <section className="card p-6">
            <h2 className="text-xl font-bold">Fulfilment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["DELIVERY", "TAKEAWAY"].map((type) => (
                <label key={type} className={`cursor-pointer rounded-xl border p-4 ${form.fulfillmentType === type ? "border-orange-600 bg-orange-50" : "border-stone-200"}`}>
                  <input type="radio" name="fulfilment" value={type} checked={form.fulfillmentType === type} onChange={(event) => setForm({ ...form, fulfillmentType: event.target.value })} className="mr-2" />
                  <strong>{type === "DELIVERY" ? "Home delivery" : "Pickup at restaurant"}</strong>
                </label>
              ))}
            </div>
            {form.fulfillmentType === "DELIVERY" && (
              <textarea className="input mt-4 min-h-24" placeholder="Full delivery address" value={form.deliveryAddress} onChange={(event) => setForm({ ...form, deliveryAddress: event.target.value })} required />
            )}
          </section>
          <section className="card p-6">
            <h2 className="text-xl font-bold">Payment</h2>
            <div className="mt-4 space-y-3">
              {[
                ["CASH_ON_DELIVERY", "Cash on Delivery", "Pay when your order arrives."],
                ["DEMO_ONLINE", "Demo Online Payment", "Simulated payment. No card details collected."],
              ].map(([value, label, note]) => (
                <label key={value} className={`block cursor-pointer rounded-xl border p-4 ${form.paymentMethod === value ? "border-orange-600 bg-orange-50" : "border-stone-200"}`}>
                  <input type="radio" name="payment" value={value} checked={form.paymentMethod === value} onChange={(event) => setForm({ ...form, paymentMethod: event.target.value })} className="mr-2" />
                  <strong>{label}</strong><p className="ml-6 mt-1 text-xs text-stone-500">{note}</p>
                </label>
              ))}
            </div>
          </section>
          <section className="card p-6">
            <h2 className="text-xl font-bold">Order notes</h2>
            <textarea className="input mt-4 min-h-24" placeholder="Allergies or special requests" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </section>
        </div>
        <aside className="card h-fit p-6">
          <h2 className="text-xl font-bold">Order summary</h2>
          <div className="mt-5 space-y-3">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm"><span>{item.quantity} × {item.foodItem.name}</span><strong>₹{(Number(item.foodItem.price) * item.quantity).toFixed(0)}</strong></div>
            ))}
          </div>
          <div className="mt-5 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><strong>₹{subtotal.toFixed(2)}</strong></div>
            <div className="mt-2 flex justify-between"><span>Delivery</span><strong>₹{deliveryFee.toFixed(2)}</strong></div>
            <div className="mt-4 flex justify-between text-lg"><span>Total</span><strong>₹{(subtotal + deliveryFee).toFixed(2)}</strong></div>
          </div>
          <button disabled={loading || !cart.items.length} className="btn-primary mt-6 w-full">{loading ? "Placing order…" : "Place order"}</button>
        </aside>
      </form>
    </DashboardShell>
  );
}
