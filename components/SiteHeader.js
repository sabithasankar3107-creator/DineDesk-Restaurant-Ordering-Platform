"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearSession, getUser } from "@/lib/client";
import { ChefHat, LogOut, Menu, ShoppingBag, UserRound, X } from "lucide-react";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setUser(getUser()), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  function logout() {
    clearSession();
    setUser(null);
    router.push("/");
  }

  const links = [
    ["Home", "/"],
    ["Menu", "/menu"],
    ["About", "/about"],
    ["Contact", "/contact"],
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-stone-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-600 text-white">
            <ChefHat size={20} />
          </span>
          Dine<span className="text-orange-600">Desk</span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={`text-sm font-semibold ${pathname === href ? "text-orange-600" : "text-stone-600 hover:text-stone-950"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link href="/customer/cart" className="icon-btn" aria-label="Cart">
                <ShoppingBag size={19} />
              </Link>
              <Link
                href={user.role === "ADMIN" ? "/admin/dashboard" : user.role === "STAFF" ? "/kitchen/dashboard" : "/customer/dashboard"}
                className="btn-secondary"
              >
                <UserRound size={17} /> Dashboard
              </Link>
              <button onClick={logout} className="icon-btn" aria-label="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary">Sign in</Link>
              <Link href="/register" className="btn-primary">Join DineDesk</Link>
            </>
          )}
        </div>
        <button className="icon-btn md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-stone-200 px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="font-semibold">
                {label}
              </Link>
            ))}
            <Link href="/login" className="btn-secondary text-center">Sign in</Link>
          </div>
        </div>
      )}
    </header>
  );
}
