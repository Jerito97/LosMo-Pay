"use client";

import { useQuickSettle } from "@/components/gastos/useQuickSettle";

export function QuickSettleButton({
  personId,
  personName,
  amount,
  expectedNet,
}: {
  personId: string;
  personName: string;
  amount: number;
  expectedNet: number; // negativo: le debés, positivo: te debe
}) {
  const { pending, settle } = useQuickSettle();
  const direction = expectedNet < 0 ? "pay" : "collect";

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={direction === "pay" ? `Ya le pagué a ${personName}` : `${personName} ya me pagó`}
      onClick={() =>
        settle({ counterpartyId: personId, name: personName, direction, amount, expectedNet })
      }
      className="relative min-h-12 flex-none cursor-pointer rounded-full bg-wine px-5 text-[16px] font-bold text-onwine disabled:opacity-60"
    >
      {pending ? "Guardando…" : direction === "pay" ? "Ya pagué" : "Ya me pagó"}
    </button>
  );
}
