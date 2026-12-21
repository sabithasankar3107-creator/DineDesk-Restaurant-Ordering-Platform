import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";

export default function PublicLayout({ children }) {
  return (
    <>
      <Suspense fallback={null}>
        <SiteHeader />
      </Suspense>
      {children}
      <footer className="border-t border-stone-200 bg-stone-950 text-stone-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="font-semibold text-white">DineDesk Restaurant</p>
          <p className="text-sm">Fresh food, warm hospitality, effortless ordering.</p>
        </div>
      </footer>
    </>
  );
}
