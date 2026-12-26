"use client";

import Link from "next/link";
import { useState } from "react";
import { BirthdayCalendar } from "@/components/grupo/BirthdayCalendar";
import { Avatar } from "@/components/ui/Avatar";
import { SearchField } from "@/components/ui/SearchField";
import { Tabs } from "@/components/ui/Tabs";
import { fitSize } from "@/lib/fit";
import { isZeroMoney, money } from "@/lib/format";

const SEARCH_FROM = 8;

export type GrupoView = "todos" | "te-deben" | "debes" | "cumples";

export interface GrupoPerson {
  id: string;
  name: string;
  isMe: boolean;
  net: number; // saldo entre VOS y esta persona puntual (no el global del grupo)
  birthday: string; // "14 de febrero"
  days: number;
  age: number;
  month: number; // 1-12
  day: number;
}

const EMPTY: Record<GrupoView, string> = {
  todos: "No hay nadie en el grupo.",
  "te-deben": "Nadie te debe nada ahora.",
  debes: "No le debés nada a nadie.",
  cumples: "No hay nadie en el grupo.",
};

function daysLabel(days: number): string {
  return days === 0 ? "Hoy" : days === 1 ? "Mañana" : `En ${days} días`;
}

function Status({ person, view }: { person: GrupoPerson; view: GrupoView }) {
  const settled = isZeroMoney(person.net);
  const [label, value, color] =
    view === "cumples"
      ? [`Cumple ${person.age}`, daysLabel(person.days), "text-ink"]
      : person.isMe
        ? ["", "", ""]
        : settled
          ? ["", "A mano", "text-muted"]
          : person.net > 0
            ? ["Te debe", money(person.net), "text-owed"]
            : ["Le debés", money(person.net), "text-owe"];

  return (
    <span className={`flex-none text-right ${color}`}>
      {label && <span className="block text-[15px] font-medium">{label}</span>}
      <span className={
          settled && view !== "cumples" ? "block text-[17px] font-medium" : "headline block text-[27px] leading-[0.95]"
        }>
        {value}
      </span>
    </span>
  );
}

export function GrupoClient({
  people,
  initialView,
}: {
  people: GrupoPerson[];
  initialView: GrupoView;
}) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<GrupoView>(initialView);
  const [calendar, setCalendar] = useState(false);

  const q = search.trim().toLowerCase();
  const matching = people.filter((p) => p.name.toLowerCase().includes(q));
  const open = matching.filter((p) => !isZeroMoney(p.net));
  const shown = {
    todos: () => [...matching].sort((a, b) => a.name.localeCompare(b.name, "es")),
    "te-deben": () => open.filter((p) => p.net > 0).sort((a, b) => b.net - a.net),
    debes: () => open.filter((p) => p.net < 0).sort((a, b) => a.net - b.net),
    cumples: () => [...matching].sort((a, b) => a.days - b.days),
  }[view]();

  return (
    <>
      <div className="bg-hero pt-1 text-onhero">
        <Tabs
          options={[
            { value: "todos", label: "Todos" },
            { value: "te-deben", label: "Te deben" },
            { value: "debes", label: "Debés" },
            { value: "cumples", label: "Cumples" },
          ]}
          value={view}
          onChange={setView}
        />
      </div>

      {people.length > SEARCH_FROM && (
        <div className="px-5 pt-3.5 pb-2">
          <SearchField value={search} onChange={setSearch} placeholder="Buscar persona" />
        </div>
      )}

      {view === "cumples" && (
        <button
          type="button"
          aria-expanded={calendar}
          onClick={() => setCalendar((c) => !c)}
          className="min-h-12 w-full cursor-pointer border-b border-line px-5 text-left text-[16px] font-bold text-owed"
        >
          {calendar ? "Ocultar calendario" : "Ver calendario"}
        </button>
      )}
      {view === "cumples" && calendar && <BirthdayCalendar people={people} />}

      <ul>
        {shown.map((p) => (
          <li key={p.id} className="border-b border-line">
            <Link href={`/personas/${p.id}`} transitionTypes={["nav-forward"]} className="flex items-center gap-3.5 px-5 py-3.5">
              <Avatar userId={p.id} size={54} />
              <span className="min-w-0 flex-1">
                <span
                  className="headline block leading-[0.95] break-words"
                  style={{ fontSize: fitSize(p.name, 170, 27) }}
                >
                  {p.isMe ? `${p.name} (vos)` : p.name}
                </span>
                <span className="block text-[15px] text-muted">{p.birthday}</span>
              </span>
              <Status person={p} view={view} />
            </Link>
          </li>
        ))}
      </ul>

      {shown.length === 0 && (
        <p className="px-5 py-7 text-[17px] text-muted">
          {q ? "Nadie con ese nombre." : EMPTY[view]}
        </p>
      )}
    </>
  );
}
