"use client";

import { useNotifications } from "./NotificationsProvider";

export function NotifBell() {
  const { unreadCount, openDrawer } = useNotifications();

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={unreadCount ? `Avisos, ${unreadCount} sin leer` : "Avisos"}
      className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-onhero"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M18 15V10a6 6 0 1 0-12 0v5l-1.6 2.4h15.2z" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
      {unreadCount > 0 && (
        <span
          className="absolute top-0 right-0 flex h-[21px] min-w-[21px] items-center justify-center rounded-full border-2 border-hero bg-rose px-1 text-[12px] font-bold text-onrose"
        >
          {unreadCount}
        </span>
      )}
    </button>
  );
}
