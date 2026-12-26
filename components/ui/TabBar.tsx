"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "@/components/ui/icons";

const TABS = [
  { href: "/inicio", label: "Inicio" },
  { href: "/gastos", label: "Gastos" },
  { href: "/personas", label: "Grupo" },
];

export function TabBar() {
  const pathname = usePathname();

  const activeIndex = TABS.findIndex((tab) => pathname.startsWith(tab.href));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center vt-tabbar">
      <div
        className="flex w-full max-w-[430px] items-center gap-3 bg-hero px-3 pt-2.5 text-onhero"
        style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))" }}
      >
        <div className="relative flex flex-1">
          {/* La marca de la pestaña activa se desliza de una a otra. */}
          <span
            aria-hidden
            className={`absolute -top-2.5 left-0 h-1 w-1/3 px-4 transition-[translate,opacity] duration-200 ease-out ${activeIndex < 0 ? "opacity-0" : ""}`}
            style={{ translate: `${Math.max(0, activeIndex) * 100}% 0` }}
          >
            <span className="block h-full rounded-b-full bg-[#ff7d95]" />
          </span>
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch
              aria-current={active ? "page" : undefined}
              className={`grid min-h-12 flex-1 place-items-center text-[16px] ${
                active ? "font-bold" : "font-medium text-onhero2"
              }`}
            >
              {tab.label}
            </Link>
          );
          })}
        </div>
        <Link
          href="/cargar"
          prefetch
          transitionTypes={["nav-forward"]}
          className="flex min-h-12 flex-none items-center gap-1.5 rounded-full bg-rose pr-4.5 pl-3.5 text-[16px] font-bold text-onrose"
        >
          <Plus size={20} />
          Cargar
        </Link>
      </div>
    </nav>
  );
}
