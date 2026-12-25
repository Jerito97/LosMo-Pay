"use client";

import { Share } from "@/components/ui/icons";
import { useToast } from "@/components/providers/OverlayProvider";
import { money } from "@/lib/format";

export function ShareExpenseButton({
  expenseId,
  description,
  amount,
}: {
  expenseId: string;
  description: string;
  amount: number;
}) {
  const { showToast } = useToast();

  async function handleShare() {
    const url = `${window.location.origin}/gastos/${expenseId}?invite=1`;
    const text = `"${description}" · ${money(amount)} — ¿formás parte? Sumate acá:`;

    if (navigator.share) {
      try {
        await navigator.share({ title: description, text, url });
      } catch {
        // El usuario canceló el share nativo: no es un error real.
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
    } catch {
      // Clipboard puede no estar disponible (http, permisos); no es crítico.
    }
    showToast("Link copiado");
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-success pr-4 pl-3 text-[16px] font-semibold text-onsuccess"
    >
      <Share size={20} />
      Compartir
    </button>
  );
}
