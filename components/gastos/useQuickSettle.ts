"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/providers/OverlayProvider";
import { createPayment, deletePayment } from "@/lib/actions/payments";

/** Registra un pago con un toque y ofrece deshacerlo. */
export function useQuickSettle() {
  const router = useRouter();
  const { showToast } = useToast();
  const [pending, startTransition] = useTransition();

  function undo(paymentId: string) {
    startTransition(async () => {
      try {
        await deletePayment(paymentId);
        showToast("Listo, no quedó registrado");
      } catch {
        showToast("No se pudo deshacer. Probá desde el perfil.");
      }
      router.refresh();
    });
  }

  function settle(input: {
    counterpartyId: string;
    name: string;
    direction: "pay" | "collect";
    amount: number;
    expectedNet: number;
  }) {
    const { name, ...payment } = input;
    startTransition(async () => {
      try {
        const id = await createPayment(payment);
        showToast(input.direction === "pay" ? `Le pagaste a ${name}` : `Te pagó ${name}`, {
          label: "Deshacer",
          onClick: () => undo(id),
        });
      } catch {
        // En producción el mensaje del servidor llega oculto: se explica acá.
        showToast("No se registró: las cuentas cambiaron. Fijate de nuevo.");
      }
      router.refresh();
    });
  }

  return { pending, settle };
}
