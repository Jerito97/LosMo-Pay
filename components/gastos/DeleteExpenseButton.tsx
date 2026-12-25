"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useSheet, useToast } from "@/components/providers/OverlayProvider";
import { deleteExpense } from "@/lib/actions/expenses";

export function DeleteExpenseButton({ expenseId }: { expenseId: string }) {
  const router = useRouter();
  const { closeSheet } = useSheet();
  const { showToast } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    if (!confirming) return setConfirming(true);
    setError(null);
    startTransition(async () => {
      try {
        await deleteExpense(expenseId);
        closeSheet();
        router.push("/gastos");
        router.refresh();
        showToast("Gasto eliminado");
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo eliminar el gasto");
      }
    });
  }

  return (
    <div>
      {confirming && (
        <div className="mt-1.5 mb-2.5 text-[15px] text-muted">
          Se borra para todos los que participan y cambia lo que se deben. No se puede deshacer.
        </div>
      )}
      <Button variant="danger" onClick={handleClick} disabled={pending}>
        {pending ? "Eliminando…" : confirming ? "Sí, eliminar para todos" : "Eliminar gasto"}
      </Button>
      {/* Va donde estaba "Eliminar gasto": un doble toque cancela, no borra. */}
      {confirming && (
        <Button
          variant="secondary"
          className="mt-2.5"
          onClick={() => setConfirming(false)}
          disabled={pending}
        >
          Cancelar
        </Button>
      )}
      {error && <div className="mt-2 text-[15px] font-medium text-owed">{error}</div>}
    </div>
  );
}
