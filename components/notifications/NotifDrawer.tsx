"use client";

import { useRouter } from "next/navigation";
import { initials } from "@/lib/format";
import { notificationUrl } from "@/lib/notificationUrl";
import { useNotifications, type NotificationItem } from "./NotificationsProvider";

const TYPE_TONE: Record<NotificationItem["type"], "a" | "b"> = {
  birthday: "a",
  expense_added: "b",
  payment_received: "b",
  weekly_summary: "b",
  payment_reminder: "a",
};

export function NotifDrawer() {
  const { notifications, drawerOpen, closeDrawer, dismiss, dismissAll } = useNotifications();
  const router = useRouter();

  if (!drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 bg-[rgba(43,16,21,0.5)] [animation:fIn_.18s_ease-out]"
      onClick={closeDrawer}
    >
      <div className="ml-auto h-full w-full max-w-[430px]">
        <div
          className="ml-auto flex h-full w-[310px] flex-col bg-paper shadow-[-18px_0_40px_rgba(43,16,21,0.25)] [animation:rIn_.24s_cubic-bezier(.2,.8,.3,1)]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex flex-none items-start justify-between gap-2.5 bg-wine px-[18px] pt-[calc(24px+env(safe-area-inset-top))] pb-[18px] text-onwine">
            <span>
              <span className="block headline text-[34px] leading-[0.92]">
                Avisos
              </span>
              <span className="mt-1 block text-[14px] font-semibold text-onwine3">
                {notifications.length ? `${notifications.length} sin leer` : "todo leído"}
              </span>
            </span>
            <button
              type="button"
              aria-label="Cerrar avisos"
              onClick={closeDrawer}
              className="-mt-2 flex h-11 w-11 flex-none cursor-pointer items-center justify-center text-[18px] text-onwine"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-[18px] py-1">
            {notifications.map((n) => {
              const tone = TYPE_TONE[n.type];
              return (
                <div
                  key={n.id}
                  className="mt-2.5 flex items-start gap-1 rounded-2xl border border-line bg-card pr-0.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      router.push(notificationUrl(n));
                    }}
                    className="flex flex-1 items-start gap-2.5 py-3.5 pl-3.5 text-left"
                  >
                    <span
                      className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-full text-[14px] font-bold"
                      style={{
                        background: tone === "a" ? "var(--rose)" : "var(--due2)",
                        color: tone === "a" ? "var(--onrose)" : "var(--ondue)",
                      }}
                    >
                      {initials(n.title)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px] font-semibold leading-tight">
                        {n.title}
                      </span>
                      <span className="mt-[3px] block text-[14px] leading-snug text-muted">
                        {n.body}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Descartar aviso"
                    onClick={() => dismiss(n.id)}
                    className="h-12 w-11 flex-none cursor-pointer text-[14px] text-faint"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
            {notifications.length === 0 && (
              <div className="px-1.5 py-10 text-center text-[15px] text-muted">
                Estás al día.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={dismissAll}
            className="mx-[18px] my-3.5 flex-none cursor-pointer rounded-full border border-line2 py-3.5 text-[14px] font-medium text-accent"
            style={{ marginBottom: "calc(28px + env(safe-area-inset-bottom))" }}
          >
            Marcar todo leído
          </button>
        </div>
      </div>
    </div>
  );
}
