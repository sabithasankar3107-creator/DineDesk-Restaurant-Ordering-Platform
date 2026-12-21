"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch, getUser } from "@/lib/client";
import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";

export default function FoodDetailsPage() {
  return (
    <Suspense fallback={<main className="page-shell">Loading dish…</main>}>
      <FoodDetailsContent />
    </Suspense>
  );
}

function FoodDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiFetch(`/api/foods/${params.id}`)
      .then((data) => setItem(data.item))
      .catch((error) => setMessage(error.message));
  }, [params.id]);

  async function addToCart() {
    if (!getUser()) {
      router.push("/login");
      return;
    }
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        body: JSON.stringify({ foodItemId: item.id, quantity: 1 }),
      });
      setMessage("Added to your cart.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (!item) return <main className="page-shell">{message || "Loading dish…"}</main>;

  return (
    <main className="page-shell">
      <Link href="/menu" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-stone-600"><ArrowLeft size={17} /> Back to menu</Link>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="h-[440px] overflow-hidden rounded-3xl bg-stone-100">
          {item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-7xl">🍽️</div>}
        </div>
        <div className="py-4">
          <p className="text-sm font-bold uppercase tracking-widest text-orange-600">{item.category?.name}</p>
          <h1 className="mt-3 text-4xl font-bold text-stone-900">{item.name}</h1>
          <p className="mt-5 text-lg leading-8 text-stone-600">{item.description}</p>
          <p className="mt-7 text-3xl font-bold">₹{Number(item.price).toFixed(0)}</p>
          <p className="mt-3 text-sm font-semibold text-stone-500">{item.isVegetarian ? "Vegetarian" : "Non-vegetarian"} · {item.isAvailable ? "Available" : "Unavailable"}</p>
          <button onClick={addToCart} disabled={!item.isAvailable} className="btn-primary mt-8 px-7 py-4"><Plus size={19} /> Add to cart</button>
          {message && <p className="mt-4 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">{message}</p>}
        </div>
      </div>
    </main>
  );
}
