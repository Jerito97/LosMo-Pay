"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import { Jersey } from "@/components/gastos/Jersey";
import { SearchField } from "@/components/ui/SearchField";
import { Tabs } from "@/components/ui/Tabs";
import { Close, Search } from "@/components/ui/icons";
import { fitSize } from "@/lib/fit";
import { money } from "@/lib/format";

type Filter = "todos" | "pendientes";

export interface ExpenseRow {
  id: string;
  description: string;
  amount: number;
  payer: string;
  dateLabel: string;
  involved: boolean; // hay algo que cobrar o pagar entre vos y otra persona
  pending: number; // positivo: te falta cobrar, negativo: te falta pagar, 0: saldado
  paid: number[]; // cuánto puso cada participante de su parte, de 0 a 1
}

function status(row: ExpenseRow) {
  if (row.pending < 0) return { label: "Debés", amount: row.pending, color: "text-owe" };
  if (row.pending > 0) return { label: "Te deben", amount: row.pending, color: "text-owed" };
  return {
    label: row.involved ? "Saldado" : "No te afecta",
    amount: row.amount,
    color: "text-muted",
  };
}

export function GastosExpenseList({ rows }: { rows: ExpenseRow[] }) {
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("todos");

  const q = search.trim().toLowerCase();
  const matches = rows
    .filter((r) => filter === "todos" || r.pending !== 0)
    .filter(
      (r) => !q || r.description.toLowerCase().includes(q) || r.payer.toLowerCase().includes(q),
    );

  return (
    <>
      <header className="page-top bg-hero px-5 pb-1.5 text-onhero">
        <div className="flex items-center justify-between">
          <h1 className="headline text-[58px] leading-[0.92]">Gastos</h1>
          <button
            type="button"
            aria-label={searching ? "Cerrar búsqueda" : "Buscar gasto o persona"}
            onClick={() => {
              setSearching((s) => !s);
              setSearch("");
            }}
            className="-mr-2.5 grid h-11 w-11 cursor-pointer place-items-center"
          >
            {searching ? <Close size={24} /> : <Search size={24} />}
          </button>
        </div>
        {searching && (
          <div className="mt-3">
            <SearchField
              autoFocus
              value={search}
              onChange={setSearch}
              placeholder="Buscar gasto o persona"
            />
          </div>
        )}
      </header>

      <div className="bg-hero text-onhero">
        <Tabs
          options={[
            { value: "todos", label: "Todos" },
            { value: "pendientes", label: "Pendientes" },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <ul>
        {matches.map((row) => {
          const { label, amount, color } = status(row);
          return (
            <li key={row.id} className="border-b border-line">
              <Link
                href={`/gastos/${row.id}`}
                transitionTypes={["nav-forward"]}
                className="flex items-center gap-3.5 px-5 py-3.5"
              >
                <ViewTransition name={`gasto-${row.id}`} share="unfold" default="none">
                  <span className="flex-none">
                    <Jersey paid={row.paid} />
                  </span>
                </ViewTransition>
                <span className="min-w-0 flex-1">
                  <span
                    className="headline block leading-[0.95] break-words"
                    style={{ fontSize: fitSize(row.description, 165, 27) }}
                  >
                    {row.description}
                  </span>
                  <span className="mt-0.5 block text-[15px] text-muted">
                    {row.payer}, {row.dateLabel.toLowerCase()}
                  </span>
                </span>
                <span className={`flex-none text-right ${color}`}>
                  <span className="block text-[15px] font-medium">{label}</span>
                  <span className="headline block text-[29px] leading-[0.95]">
                    {money(amount)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {matches.length === 0 && (
        <p className="px-5 py-7 text-[17px] text-muted">
          {q
            ? "Ningún gasto coincide con esa búsqueda."
            : filter === "pendientes"
              ? "No tenés gastos pendientes: estás al día con todos."
              : "Todavía no hay gastos. Tocá Cargar para sumar el primero."}
        </p>
      )}
    </>
  );
}
