"use client";

import { Button } from "@/components/ui/Button";
import { useSheet } from "@/components/providers/OverlayProvider";
import { SaldarSheet } from "@/components/sheets/SaldarSheet";
import { money } from "@/lib/format";

export function PayMyShareButton({
  payerId,
  payerName,
  amount,
}: {
  payerId: string;
  payerName: string;
  amount: number;
}) {
  const { openSheet } = useSheet();

  return (
    <Button
      onClick={() =>
        openSheet(
          <SaldarSheet
            counterpartyId={payerId}
            counterpartyName={payerName}
            direction="pay"
            suggestedAmount={amount}
          />,
        )
      }
    >
      Marcar como pagado ({money(amount)})
    </Button>
  );
}
