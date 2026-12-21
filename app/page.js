import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { ArrowRight, Clock3, ShieldCheck, UtensilsCrossed } from "lucide-react";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-stone-950 text-white">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 70% 20%, #ea580c 0, transparent 34%), radial-gradient(circle at 20% 80%, #fb923c 0, transparent 26%)" }} />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-2 lg:px-8 lg:py-32">
            <div>
              <p className="mb-5 inline-flex rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-300">Fresh flavours, delivered with care</p>
              <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">Your table.<br /><span className="text-orange-500">Your moment.</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-stone-300">Discover handcrafted dishes, order in a few taps, or reserve your perfect table at DineDesk.</p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link href="/menu" className="btn-primary px-7 py-4">Explore the menu <ArrowRight size={18} /></Link>
                <Link href="/customer/reservations" className="btn-secondary border-stone-700 bg-transparent px-7 py-4 text-white hover:text-orange-400">Reserve a table</Link>
              </div>
            </div>
            <div className="relative">
              <div className="h-[420px] overflow-hidden rounded-[2.5rem] border border-white/10 shadow-2xl">
                <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85" alt="DineDesk signature cuisine" className="h-full w-full object-cover" />
              </div>
              <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white p-4 text-stone-900 shadow-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-600">Today&apos;s favourite</p>
                <p className="mt-1 font-bold">Butter Chicken</p>
              </div>
            </div>
          </div>
        </section>
        <section className="page-shell">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              [UtensilsCrossed, "Freshly prepared", "Every dish is cooked to order by our kitchen team."],
              [Clock3, "Fast & reliable", "Live order tracking keeps you informed at every step."],
              [ShieldCheck, "Simple & secure", "Protected accounts and safe demo payment records."],
            ].map(([Icon, title, text]) => (
              <div key={title} className="card p-6">
                <Icon className="text-orange-600" size={28} />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-500">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-stone-200 bg-stone-950 py-8 text-stone-300">
        <div className="mx-auto max-w-7xl px-5 text-sm lg:px-8">© 2026 DineDesk. Fresh food, warm hospitality.</div>
      </footer>
    </>
  );
}
