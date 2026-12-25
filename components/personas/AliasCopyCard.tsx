"use client";

import { useCopy } from "@/components/ui/useCopy";

export function AliasCopyCard({ alias }: { alias: string }) {
  const { copied, copy } = useCopy(alias);

  return (
    <div className="mt-2.5 flex items-stretch overflow-hidden rounded-2xl border border-line bg-card">
      <span className="min-w-0 flex-1 truncate p-3.5 text-[15px] font-semibold">{alias}</span>
      <button
        type="button"
        onClick={copy}
        className="flex-none cursor-pointer bg-wine px-4.5 text-[14px] font-medium text-onwine"
      >
        {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}
