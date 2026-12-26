"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { CopyAliasButton } from "@/components/ui/CopyAliasButton";
import { useSheet, useToast } from "@/components/providers/OverlayProvider";
import { settleStep } from "@/lib/actions/payments";
import { fitSize } from "@/lib/fit";
import { money } from "@/lib/format";

interface StepView {
  stepKey: string;
  kind: "pay" | "collect" | "loop";
  amount: number;
  other: { name: string; alias: string } | null;
  legs: Array<{ from: string; to: string; amount: number }>;
}

const copy = {
  pay: { title: "Le pagás a", action: "Ya pagué", confirm: "Sí, ya le pagué", done: "Pago registrado" },
  collect: { title: "Te paga", action: "Ya me pagó", confirm: "Sí, ya me pagó", done: "Cobro registrado" },
  loop: { title: "Sin transferir nada", action: "Cancelar estas deudas", confirm: "Sí, cancelarlas", done: "Deudas canceladas" },
};

function Legs({ legs }: { legs: StepView["legs"] }) {
  return (
    <ul className="flex flex-col gap-1 text-[15px] text-muted">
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
      <div className="headline text-[36px] leading-[0.92]">
        {kind === "pay"
          ? `Le pagaste ${money(amount)} a ${other?.name}`
          : kind === "collect"
            ? `${other?.name} te pagó ${money(amount)}`
            : "Cancelar deudas cruzadas"}
      </div>
      <div>
        <div className="mb-2 text-[15px] font-semibold">Se descuentan estas deudas</div>
        <Legs legs={legs} />
      </div>
      {error && <div className="text-[15px] font-medium text-owed">{error}</div>}
      <Button onClick={handleConfirm} disabled={pending}>
        {pending ? "Guardando…" : copy[kind].confirm}
      </Button>
      <Button variant="secondary" onClick={closeSheet} disabled={pending}>
        Todavía no
      </Button>
    </div>
  );
}

export function StepBand(step: StepView) {
  const { openSheet } = useSheet();
  const { kind, amount, other } = step;

  return (
    <div className={`knit paint px-5 py-5.5 ${kind === "pay" ? "bg-wine text-onwine" : "bg-due text-ondue"}`}>
      <div className="flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-[16px] font-medium">{copy[kind].title}</span>
          <span
            className="headline block leading-[0.92] break-words"
            style={{ fontSize: fitSize(other?.name ?? "Se cancela solo", 170, 46, 22) }}
          >
            {other ? other.name : "Se cancela solo"}
          </span>
        </span>
        <span
          className="headline flex-none leading-[0.92]"
          style={{ fontSize: fitSize(money(amount), 160, 64) }}
        >
          {money(amount)}
        </span>
      </div>
      <div className="mt-4.5 flex gap-2">
        {kind === "pay" && other && <CopyAliasButton alias={other.alias} />}
        <button
          type="button"
          onClick={() => openSheet(<ConfirmSheet {...step} />)}
          className={`min-h-12 flex-1 cursor-pointer rounded-full text-[16px] font-bold ${
            kind === "pay" ? "bg-white text-[#570115]" : "bg-[#570115] text-white"
          }`}
        >
          {copy[kind].action}
        </button>
      </div>
    </div>
  );
}
