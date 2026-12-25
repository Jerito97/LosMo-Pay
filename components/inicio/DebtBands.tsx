"use client";

import { useState } from "react";
import { CopyAliasButton } from "@/components/ui/CopyAliasButton";
import { useSheet } from "@/components/providers/OverlayProvider";
import { SaldarSheet } from "@/components/sheets/SaldarSheet";
import { useQuickSettle } from "@/components/gastos/useQuickSettle";
import { money } from "@/lib/format";

export interface Debt {
  id: string;
  name: string;
  alias: string;
  amount: number; // positivo: te debe, negativo: le debés
}

function Band({
  debt,
  open,
  alternate,
  onToggle,
}: {
  debt: Debt;
  open: boolean;
  alternate: boolean;
  onToggle: () => void;
}) {
  const { openSheet } = useSheet();
  const { pending, settle } = useQuickSettle();
  const owe = debt.amount < 0;
  const amount = Math.abs(debt.amount);
  const color = owe
    ? `${alternate ? "bg-wine2" : "bg-wine"} text-onwine`
    : `${alternate ? "bg-due2" : "bg-due"} text-ondue`;

  return (
    <div
      className={`flex shrink-0 basis-auto flex-col justify-center ${color}`}
      style={{ flexGrow: amount, minHeight: open ? 176 : 66 }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-15 w-full cursor-pointer items-center justify-between gap-3 px-5 py-1.5 text-left"
      >
        <span className="min-w-0">
          <span className="block text-[15px] font-medium">{owe ? "Le debés a" : "Te debe"}</span>
          <span className="block text-[25px] leading-[1.1] font-bold tracking-[-0.01em] break-words">
            {debt.name}
          </span>
        </span>
        <span className="flex-none text-[27px] font-bold tracking-[-0.02em]">{money(amount)}</span>
      </button>

      {open && (
        <div className="px-5 pt-1.5 pb-1">
          <div className="flex gap-2">
            {owe && <CopyAliasButton alias={debt.alias} />}
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                settle({
                  counterpartyId: debt.id,
                  name: debt.name,
                  direction: owe ? "pay" : "collect",
                  amount,
                  expectedNet: debt.amount,
                })
              }
              className={`min-h-12 flex-1 cursor-pointer rounded-full text-[16px] font-bold disabled:opacity-60 ${
                owe ? "bg-white text-[#570115]" : "bg-[#570115] text-white"
              }`}
            >
              {pending ? "Guardando…" : owe ? "Ya pagué" : "Ya me pagó"}
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              openSheet(
                <SaldarSheet
                  counterpartyId={debt.id}
                  counterpartyName={debt.name}
                  direction={owe ? "pay" : "collect"}
                  suggestedAmount={amount}
                />,
              )
            }
            className="min-h-11 w-full cursor-pointer text-[15px] font-medium underline underline-offset-4"
          >
            Fue otro monto
          </button>
        </div>
      )}
    </div>
  );
}

export function DebtBands({ debts, openFirst }: { debts: Debt[]; openFirst: boolean }) {
  const toPay = debts.filter((d) => d.amount < 0).sort((a, b) => a.amount - b.amount);
  const toCollect = debts.filter((d) => d.amount > 0).sort((a, b) => b.amount - a.amount);
  const [openId, setOpenId] = useState<string | null>(openFirst ? (toPay[0]?.id ?? null) : null);

  if (debts.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-1.5 bg-wine px-5 text-center text-onwine">
        <span className="headline text-[34px] leading-tight">A mano con todos</span>
        <span className="text-[17px]">No le debés a nadie y nadie te debe.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {[toPay, toCollect].map((group) =>
        group.map((debt, i) => (
          <Band
            key={debt.id}
            debt={debt}
            open={openId === debt.id}
            alternate={i % 2 === 1}
            onToggle={() => setOpenId((id) => (id === debt.id ? null : debt.id))}
          />
        )),
      )}
    </div>
  );
}
