"use client";

import { NotifBell } from "@/components/notifications/NotifBell";
import { PerfilSheet } from "@/components/sheets/PerfilSheet";
import { useSheet } from "@/components/providers/OverlayProvider";
import { Avatar } from "@/components/ui/Avatar";

export function InicioHeaderActions({
  meId,
  username,
  alias,
  birthdayLabel,
}: {
  meId: string;
  username: string;
  alias: string;
  birthdayLabel: string;
}) {
  const { openSheet } = useSheet();

  return (
    <div className="flex flex-none gap-2">
      <NotifBell />
      <button
        type="button"
        aria-label="Tu perfil y ajustes"
        onClick={() =>
          openSheet(
            <PerfilSheet
              meId={meId}
              username={username}
              alias={alias}
              birthdayLabel={birthdayLabel}
            />,
          )
        }
        className="-mr-1 grid h-11 w-11 cursor-pointer place-items-center rounded-full"
      >
        <Avatar userId={meId} size={40} />
      </button>
    </div>
  );
}
