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

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center">
      <div
        className="flex w-full max-w-[430px] items-center gap-0.5 border-t border-line bg-paper px-3 pt-2.5"
        style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))" }}
      >
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`grid min-h-12 flex-1 place-items-center text-[16px] ${
                active ? "font-bold text-ink" : "font-medium text-muted"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
        <Link
          href="/cargar"
          className="flex min-h-12 flex-none items-center gap-1.5 rounded-full bg-rose pr-4.5 pl-3.5 text-[16px] font-bold text-onrose"
        >
          <Plus size={20} />
          Cargar
        </Link>
      </div>
    </nav>
  );
}
