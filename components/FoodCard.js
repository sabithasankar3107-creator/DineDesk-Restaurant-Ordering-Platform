"use client";

import Link from "next/link";
import { Plus, Star } from "lucide-react";

export default function FoodCard({ item, onAdd }) {
  return (
    <article className="card group overflow-hidden">
      <Link href={`/menu/${item.id}`} className="block">
        <div className="relative h-52 overflow-hidden bg-stone-100">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="grid h-full place-items-center text-5xl">🍽️</div>
          )}
          {item.isFeatured && (
            <span className="absolute left-3 top-3 rounded-full bg-orange-600 px-3 py-1 text-xs font-bold text-white">
              <Star size={12} className="mr-1 inline" /> Popular
            </span>
          )}
        </div>
      </Link>
      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">{item.category?.name}</p>
            <Link href={`/menu/${item.id}`} className="mt-1 block text-lg font-bold text-stone-900 hover:text-orange-600">{item.name}</Link>
          </div>
          <span className={`mt-1 h-3 w-3 rounded-full ${item.isVegetarian ? "bg-green-600" : "bg-red-600"}`} title={item.isVegetarian ? "Vegetarian" : "Non-vegetarian"} />
        </div>
        <p className="line-clamp-2 text-sm text-stone-500">{item.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-bold text-stone-900">₹{Number(item.price).toFixed(0)}</span>
          {onAdd && (
            <button onClick={() => onAdd(item)} className="btn-primary px-3 py-2" aria-label={`Add ${item.name}`}>
              <Plus size={18} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
