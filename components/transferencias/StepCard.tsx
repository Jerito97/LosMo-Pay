"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { AliasCopyCard } from "@/components/personas/AliasCopyCard";
import { useSheet, useToast } from "@/components/providers/OverlayProvider";
import { settleStep } from "@/lib/actions/payments";
import { money } from "@/lib/format";

interface StepView {
  stepKey: string;
  kind: "pay" | "collect" | "loop";
  amount: number;
  other: { id: string; name: string; alias: string } | null;
  legs: Array<{ from: string; to: string; amount: number }>;
}

const copy = {
  pay: { title: "Pagale a", action: "Ya pagué", confirm: "Sí, ya le pagué", done: "Pago registrado" },
  collect: { title: "Te paga", action: "Marcar cobrado", confirm: "Sí, ya me pagó", done: "Cobro registrado" },
  loop: { title: "", action: "Cancelar estas deudas", confirm: "Sí, cancelarlas", done: "Deudas canceladas" },
};

function Legs({ legs }: { legs: StepView["legs"] }) {
  return (
    <ul className="flex flex-col gap-1 text-[13px] text-muted">
      {legs.map((leg) => (
        <li key={`${leg.from}-${leg.to}`} className="flex justify-between gap-3">
          <span className="min-w-0">
            {leg.from} → {leg.to}
          </span>
          <span className="flex-none">{money(leg.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

function ConfirmSheet({ stepKey, kind, amount, other, legs }: StepView) {
  const router = useRouter();
  const { closeSheet } = useSheet();
  const { showToast } = useToast();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      try {
        await settleStep(stepKey);
        closeSheet();
        showToast(copy[kind].done);
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo registrar");
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="font-[family-name:var(--font-display)] text-[27px] leading-tight">
        {kind === "pay"
          ? `Le pagaste ${money(amount)} a ${other?.name}`
          : kind === "collect"
            ? `${other?.name} te pagó ${money(amount)}`
            : "Cancelar deudas cruzadas"}
      </div>
      <div>
        <div className="mb-2 text-[13.5px] font-semibold">Se descuentan estas deudas</div>
        <Legs legs={legs} />
      </div>
      {error && <div className="text-[13px] font-medium text-rose">{error}</div>}
      <Button onClick={handleConfirm} disabled={pending}>
        {pending ? "Guardando…" : copy[kind].confirm}
      </Button>
      <Button variant="secondary" onClick={closeSheet} disabled={pending}>
        Todavía no
      </Button>
    </div>
  );
}

export function StepCard(step: StepView) {
  const { openSheet } = useSheet();
  const { kind, amount, other, legs } = step;

  return (
    <div className="rounded-2xl border border-line bg-card p-3.5 shadow-[0_2px_8px_rgba(43,16,21,0.04)]">
      <div className="flex items-center gap-3">
        {other && <Avatar name={other.name} userId={other.id} size={38} />}
        <span className="min-w-0 flex-1 text-[16px] font-semibold tracking-tight">
          {other ? `${copy[kind].title} ${other.name}` : "Se cancela sin transferir"}
        </span>
        <span className={`flex-none text-[18px] font-semibold ${kind === "pay" ? "text-rose" : ""}`}>
          {money(amount)}
        </span>
      </div>

      {legs.length > 1 && (
        <div className="mt-3 border-t border-line pt-3">
          <div className="mb-1.5 text-[13px] font-semibold">
            {kind === "loop" ? "Se deben en ronda" : "Con eso se cancelan"}
          </div>
          <Legs legs={legs} />
        </div>
      )}

      {kind === "pay" && other && <AliasCopyCard alias={other.alias} />}
      <Button
        variant={kind === "pay" ? "primary" : "secondary"}
        className="mt-2.5 !py-3.5"
        onClick={() => openSheet(<ConfirmSheet {...step} />)}
      >
        {copy[kind].action}
      </Button>
    </div>
  );
}
