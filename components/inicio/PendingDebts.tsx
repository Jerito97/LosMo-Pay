"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { useCopy } from "@/components/ui/useCopy";
import { useSheet } from "@/components/providers/OverlayProvider";
import { SaldarSheet } from "@/components/sheets/SaldarSheet";
import { money } from "@/lib/format";

export interface Debt {
  id: string;
  name: string;
  alias: string;
  amount: number; // positivo: te debe, negativo: le debés
}

const MAX_TO_COLLECT = 3;

const cardClass =
  "rounded-2xl border border-line bg-card p-3.5 shadow-[0_2px_8px_rgba(43,16,21,0.04)]";
const actionClass = "cursor-pointer rounded-xl px-3 py-3 text-[13px] font-semibold";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-6.5 px-1 font-[family-name:var(--font-display)] text-[23px] font-normal">
      {children}
    </h2>
  );
}

function PersonLink({ debt }: { debt: Debt }) {
  return (
    <Link href={`/personas/${debt.id}`} className="flex min-w-0 flex-1 items-center gap-3">
      <Avatar name={debt.name} userId={debt.id} size={38} />
      <span className="min-w-0 flex-1 text-[16px] font-semibold tracking-tight">{debt.name}</span>
    </Link>
  );
}

function ToPayCard({ debt }: { debt: Debt }) {
  const { openSheet } = useSheet();
  const { copied, copy } = useCopy(debt.alias);

  return (
    <div className={cardClass}>
      <div className="flex items-center gap-3">
        <PersonLink debt={debt} />
        <span className="flex-none text-[18px] font-semibold text-rose">{money(debt.amount)}</span>
      </div>
      <div className="mt-3 truncate text-[12px] text-muted">
        Alias: <span className="font-semibold text-ink">{debt.alias}</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className={`${actionClass} border border-line2 text-ink`}>
          {copied ? "Copiado" : "Copiar alias"}
        </button>
        <button
          type="button"
          onClick={() =>
            openSheet(
              <SaldarSheet
                counterpartyId={debt.id}
                counterpartyName={debt.name}
                direction="pay"
                suggestedAmount={Math.abs(debt.amount)}
              />,
            )
          }
          className={`${actionClass} bg-wine text-onwine`}
        >
          Ya pagué
        </button>
      </div>
    </div>
  );
}

function ToCollectCard({ debt }: { debt: Debt }) {
  const { openSheet } = useSheet();

  return (
    <div className={`${cardClass} flex items-center gap-3`}>
      <PersonLink debt={debt} />
      <span className="flex flex-none flex-col items-end gap-1.5">
        <span className="text-[16.5px] font-semibold">{money(debt.amount)}</span>
        <button
          type="button"
          onClick={() =>
            openSheet(
              <SaldarSheet
                counterpartyId={debt.id}
                counterpartyName={debt.name}
                direction="collect"
                suggestedAmount={debt.amount}
              />,
            )
          }
          className="cursor-pointer rounded-full border border-line2 px-3 py-2 text-[11.5px] font-semibold text-ink"
        >
          Marcar cobrado
        </button>
      </span>
    </div>
  );
}

export function PendingDebts({ debts }: { debts: Debt[] }) {
  const toPay = debts.filter((d) => d.amount < 0).sort((a, b) => a.amount - b.amount);
  const toCollect = debts.filter((d) => d.amount > 0).sort((a, b) => b.amount - a.amount);

  return (
    <>
      {toPay.length > 0 && (
        <section>
          <SectionTitle>Tenés que pagar</SectionTitle>
          <div className="mt-3 flex flex-col gap-2.5">
            {toPay.map((debt) => (
              <ToPayCard key={debt.id} debt={debt} />
            ))}
          </div>
        </section>
      )}
      {toCollect.length > 0 && (
        <section>
          <SectionTitle>Te deben</SectionTitle>
          <div className="mt-3 flex flex-col gap-2.5">
            {toCollect.slice(0, MAX_TO_COLLECT).map((debt) => (
              <ToCollectCard key={debt.id} debt={debt} />
            ))}
          </div>
          {toCollect.length > MAX_TO_COLLECT && (
            <Link href="/personas" className="mt-3 block px-1 text-[13px] font-semibold text-accent">
              Ver los {toCollect.length} que te deben →
            </Link>
          )}
        </section>
      )}
    </>
  );
}
