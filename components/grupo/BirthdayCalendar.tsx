"use client";

import { useMemo, useState } from "react";
import { ChevronLeft } from "@/components/ui/icons";
import { calendarCells, nowInArgentina } from "@/lib/dates";
import { MONTHS_FULL, WEEKDAYS_ABBR } from "@/lib/format";

export function BirthdayCalendar({
  people,
}: {
  people: Array<{ id: string; name: string; month: number; day: number }>;
}) {
  // Hora argentina fija (no la del dispositivo): así el calendario coincide
  // con los "días" que ya vienen calculados en el servidor con este mismo huso.
  const now = useMemo(() => nowInArgentina(), []);
  const [shift, setShift] = useState(0);
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + shift, 1));
  const month = first.getUTCMonth();
  const year = first.getUTCFullYear();

  const cells = calendarCells(year, month, people.map((p) => [p.month, p.day]), now);
  const inMonth = people.filter((p) => p.month === month + 1).sort((a, b) => a.day - b.day);

  return (
    <div className="border-b border-line px-5 py-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mes anterior"
          onClick={() => setShift((s) => s - 1)}
          className="-ml-2.5 grid h-11 w-11 cursor-pointer place-items-center"
        >
          <ChevronLeft />
        </button>
        <span className="text-[19px] font-bold first-letter:uppercase">
          {MONTHS_FULL[month]} {year}
        </span>
        <button
          type="button"
          aria-label="Mes siguiente"
          onClick={() => setShift((s) => s + 1)}
          className="-mr-2.5 grid h-11 w-11 rotate-180 cursor-pointer place-items-center"
        >
          <ChevronLeft />
        </button>
      </div>

      <div className="mt-1 grid grid-cols-7 text-center text-[16px]">
        {WEEKDAYS_ABBR.map((w, i) => (
          <span key={i} className="pb-1 text-[14px] font-medium text-muted">
            {w}
          </span>
        ))}
        {cells.map((cell, i) => (
          <span
            key={i}
            className={`mx-auto grid h-10 w-10 place-items-center rounded-full ${
              cell.hasBirthday
                ? "bg-rose font-bold text-onrose"
                : cell.isToday
                  ? "border-2 border-ink font-bold"
                  : "text-muted"
            }`}
          >
            {cell.day}
          </span>
        ))}
      </div>

      <p className="mt-3 text-[16px]">
        {inMonth.length === 0
          ? "Nadie cumple este mes."
          : inMonth.map((p) => `${p.name} el ${p.day}`).join(", ") + "."}
      </p>
    </div>
  );
}
