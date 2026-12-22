"use client";

import { useCopy } from "@/components/ui/useCopy";

export function AliasCopyCard({ alias }: { alias: string }) {
  const { copied, copy } = useCopy(alias);

  return (
    <div className="mt-2.5 flex items-stretch overflow-hidden rounded-2xl border border-line bg-card shadow-[0_2px_8px_rgba(43,16,21,0.04)]">
      <span className="min-w-0 flex-1 truncate p-3.5 text-[14.5px] font-semibold">{alias}</span>
      <button
        type="button"
        onClick={copy}
        className="flex-none cursor-pointer bg-wine px-4.5 text-[11px] font-bold tracking-wide text-onwine uppercase"
      >
        {copied ? "listo" : "copiar"}
      </button>
    </div>
  );
}
