"use client";

import type { ReactNode } from "react";
import { useSheet } from "@/components/providers/OverlayProvider";

export function ExpenseMenuButton({ children }: { children: ReactNode }) {
  const { openSheet } = useSheet();

  return (
    <button
      type="button"
      aria-label="Más opciones"
      onClick={() => openSheet(<div className="flex flex-col gap-2.5">{children}</div>)}
      className="-my-2.5 flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <circle cx="5" cy="12" r="1.9" />
        <circle cx="12" cy="12" r="1.9" />
        <circle cx="19" cy="12" r="1.9" />
      </svg>
    </button>
  );
}
