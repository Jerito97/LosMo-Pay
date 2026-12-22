"use client";

import { useSheet } from "@/components/providers/OverlayProvider";
import { SaldarSheet } from "@/components/sheets/SaldarSheet";

export function CollectShareButton({
  participantId,
  participantName,
  amount,
}: {
  participantId: string;
  participantName: string;
  amount: number;
}) {
  const { openSheet } = useSheet();

  return (
    <button
      type="button"
      onClick={() =>
        openSheet(
          <SaldarSheet
            counterpartyId={participantId}
            counterpartyName={participantName}
            direction="collect"
            suggestedAmount={amount}
          />,
        )
      }
      className="flex-none cursor-pointer rounded-full bg-wine px-3 py-2 text-[11.5px] font-semibold text-onwine"
    >
      Marcar cobrado
    </button>
  );
}
