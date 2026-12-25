"use client";

import { useCopy } from "@/components/ui/useCopy";

export function CopyAliasButton({ alias }: { alias: string }) {
  const { copied, copy } = useCopy(alias);
  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-12 flex-1 cursor-pointer rounded-full border-2 border-current text-[16px] font-semibold"
    >
      {copied ? "Copiado" : "Copiar alias"}
    </button>
  );
}
