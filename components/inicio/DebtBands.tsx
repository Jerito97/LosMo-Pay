"use client";

import { useState, ViewTransition, type CSSProperties } from "react";
import { CopyAliasButton } from "@/components/ui/CopyAliasButton";
import { useSheet } from "@/components/providers/OverlayProvider";
import { SaldarSheet } from "@/components/sheets/SaldarSheet";
import { useQuickSettle } from "@/components/gastos/useQuickSettle";
import { ClubJersey } from "@/components/ui/ClubJersey";
import { fitSize, textWidth } from "@/lib/fit";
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
  index,
  onToggle,
}: {
  debt: Debt;
  open: boolean;
  alternate: boolean;
  index: number;
  onToggle: () => void;
}) {
  const { openSheet } = useSheet();
  const { pending, settle } = useQuickSettle();
  const owe = debt.amount < 0;
  const amount = Math.abs(debt.amount);
  const amountSize = fitSize(money(amount), 150, 40);
  const nameSize = fitSize(debt.name, 335 - textWidth(money(amount)) * amountSize, 40, 22);
  const color = owe
    ? `${alternate ? "bg-wine2" : "bg-wine"} text-onwine`
    : `${alternate ? "bg-due2" : "bg-due"} text-ondue`;

  return (
    <div
      className={`knit paint flex shrink-0 basis-auto flex-col justify-center py-1 transition-[min-height] duration-300 ${color}`}
      style={{ flexGrow: amount, minHeight: open ? 178 : 72, "--i": index } as CSSProperties}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-15 w-full cursor-pointer items-center justify-between gap-3 px-5 py-1 text-left"
      >
        <span className="min-w-0">
          <span className="block text-[15px] font-medium">{owe ? "Le debés a" : "Te debe"}</span>
          <span className="headline block leading-[0.9] break-words" style={{ fontSize: nameSize }}>
            {debt.name}
          </span>
        </span>
        <span className="headline flex-none self-end leading-[0.9]" style={{ fontSize: amountSize }}>
          {money(amount)}
        </span>
      </button>

      <div
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden px-5">
          <div className="h-2" />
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
      </div>
    </div>
  );
}

export function DebtBands({ debts, openFirst }: { debts: Debt[]; openFirst: boolean }) {
  const toPay = debts.filter((d) => d.amount < 0).sort((a, b) => a.amount - b.amount);
  const toCollect = debts.filter((d) => d.amount > 0).sort((a, b) => b.amount - a.amount);
  const [openId, setOpenId] = useState<string | null>(openFirst ? (toPay[0]?.id ?? null) : null);

  if (debts.length === 0) {
    return (
      <div className="knit paint flex flex-1 flex-col items-center justify-center gap-2 bg-wine px-5 py-8 text-center text-onwine">
        <ClubJersey size={168} />
        <span className="headline mt-3 text-[56px] leading-[0.9]">A mano con todos</span>
        <span className="text-[18px]">No le debés a nadie y nadie te debe.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-line">
      {[toPay, toCollect].map((group, g) =>
        group.map((debt, i) => (
          <ViewTransition
            key={debt.id}
            name={`deuda-${debt.id}`}
            exit="band"
            update="band"
            default="none"
          >
            <Band
              debt={debt}
              open={openId === debt.id}
              alternate={i % 2 === 1}
              index={g * toPay.length + i}
              onToggle={() => setOpenId((id) => (id === debt.id ? null : debt.id))}
            />
          </ViewTransition>
        )),
      )}
    </div>
  );
}
