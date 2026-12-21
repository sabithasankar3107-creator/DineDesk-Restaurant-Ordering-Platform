"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearSession, getUser } from "@/lib/client";
import {
  BarChart3,
  ChefHat,
  ClipboardList,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  Table2,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";

const links = {
  ADMIN: [
    ["Dashboard", "/admin/dashboard", BarChart3],
    ["Food Items", "/admin/foods", UtensilsCrossed],
    ["Categories", "/admin/categories", ClipboardList],
    ["Orders", "/admin/orders", ShoppingBag],
    ["Reservations", "/admin/reservations", Table2],
    ["Tables", "/admin/tables", Table2],
    ["Customers", "/admin/customers", Users],
    ["Staff", "/admin/staff", Users],
    ["Settings", "/admin/settings", Settings],
  ],
  STAFF: [
    ["Kitchen", "/kitchen/dashboard", ChefHat],
    ["Orders", "/kitchen/orders", ClipboardList],
  ],
  CUSTOMER: [
    ["Dashboard", "/customer/dashboard", BarChart3],
    ["Cart", "/customer/cart", ShoppingBag],
    ["Orders", "/customer/orders", ClipboardList],
    ["Reservations", "/customer/reservations", Table2],
    ["Profile", "/customer/profile", Users],
  ],
};

export default function DashboardShell({ role, title, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const current = getUser();
    if (!current || current.role !== role) {
      router.replace("/login");
      return;
    }
    const timer = window.setTimeout(() => {
      setUser(current);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [role, router]);

  function logout() {
    clearSession();
    router.push("/login");
  }

  if (!ready) return <div className="grid min-h-screen place-items-center bg-stone-100">Loading DineDesk…</div>;

  return (
    <div className="min-h-screen bg-stone-100">
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-stone-950 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-20 items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold">
            <ChefHat className="text-orange-500" /> DineDesk
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden"><X /></button>
        </div>
        <nav className="space-y-1 px-4">
          {links[role].map(([label, href, Icon]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${pathname === href ? "bg-orange-600 text-white" : "text-stone-300 hover:bg-white/10"}`}
            >
              <Icon size={19} /> {label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="absolute bottom-6 left-4 right-4 flex items-center gap-3 rounded-xl px-4 py-3 text-stone-300 hover:bg-white/10">
          <LogOut size={19} /> Logout
        </button>
      </aside>
      <main className="lg:pl-72">
        <header className="flex h-20 items-center justify-between border-b border-stone-200 bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="icon-btn lg:hidden"><Menu /></button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">{role === "STAFF" ? "Kitchen" : role.toLowerCase()}</p>
              <h1 className="text-xl font-bold text-stone-900">{title}</h1>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-stone-900">{user?.name}</p>
            <p className="text-xs text-stone-500">{user?.email}</p>
          </div>
        </header>
        <div className="p-5 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
