"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, getUser } from "@/lib/client";
import FoodCard from "@/components/FoodCard";
import { Search } from "lucide-react";

export default function MenuPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/api/foods"), apiFetch("/api/categories")])
      .then(([foodData, categoryData]) => {
        setItems(foodData.items);
        setCategories(categoryData.categories);
      })
      .catch(() => setMessage("The menu could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          (!category || item.category.slug === category) &&
          (!search || `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()))
      ),
    [items, category, search]
  );

  async function addItem(item) {
    if (!getUser()) {
      router.push("/login");
      return;
    }
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        body: JSON.stringify({ foodItemId: item.id, quantity: 1 }),
      });
      setMessage(`${item.name} added to your cart.`);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="page-shell">
      <div className="max-w-2xl">
        <p className="text-sm font-bold uppercase tracking-widest text-orange-600">Digital menu</p>
        <h1 className="section-title mt-3">Find your next favourite dish.</h1>
      </div>
      <div className="mt-8 flex flex-col gap-4 md:flex-row">
        <label className="relative flex-1">
          <Search className="absolute left-4 top-3.5 text-stone-400" size={19} />
          <input className="input pl-12" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes…" />
        </label>
        <select className="input md:w-64" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </div>
      {message && <p className="mt-5 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-800">{message}</p>}
      {loading ? (
        <p className="mt-12 text-stone-500">Loading delicious dishes…</p>
      ) : filtered.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => <FoodCard key={item.id} item={item} onAdd={addItem} />)}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-dashed border-stone-300 p-12 text-center text-stone-500">No dishes match your search.</div>
      )}
    </main>
  );
}
