"use client";

import { ViewTransition, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { JerseyShape } from "@/components/ui/JerseyShape";

const TITLES: Record<string, string> = { "/gastos": "Gastos", "/personas": "Grupo", "/config": "Ajustes" };

/** Lo que se ve mientras llegan los datos: la misma pantalla, todavía vacía. */
export function PageSkeleton() {
  const pathname = usePathname();
  const title = TITLES[pathname];
  const expenseId = pathname.match(/^\/gastos\/(.+)/)?.[1];

  return (
    <div role="status" aria-label="Cargando" className="flex flex-1 flex-col">
      <div className={`page-top bg-hero px-5 text-onhero ${title ? "pb-14" : "h-[calc(204px+env(safe-area-inset-top))]"}`}>
        {title && <div className="headline text-[58px] leading-[0.92]">{title}</div>}
      </div>
      {expenseId ? (
        <ViewTransition name={`gasto-${expenseId}`} share="unfold" default="none">
          <Bands colors={["bg-wine", "bg-due2", "bg-due2"]} />
        </ViewTransition>
      ) : pathname === "/inicio" ? (
        <Bands colors={["bg-line", "bg-line", "bg-line", "bg-line"]} />
      ) : (
        <div className="pt-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="wait flex items-center gap-3.5 border-b border-line px-5 py-3.5"
              style={{ "--i": i } as CSSProperties}
            >
              <JerseyShape size={54} collar="var(--line)">
                <path d="M0 0h48v48H0z" fill="var(--line)" />
              </JerseyShape>
              <span className="h-6 w-2/5 rounded-md bg-line" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Bands({ colors }: { colors: string[] }) {
  return (
    <div className="flex flex-1 flex-col gap-[3px]">
      {colors.map((color, i) => (
        <div
          key={i}
          className={`knit wait min-h-[76px] flex-1 ${color}`}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </div>
  );
}
