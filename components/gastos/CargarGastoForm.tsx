"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@/components/ui/SearchField";
import { Close } from "@/components/ui/icons";
import { useToast } from "@/components/providers/OverlayProvider";
import { createExpense } from "@/lib/actions/expenses";
import { formatAmountInput, parseAmountInput } from "@/lib/amountInput";
import { fitSize } from "@/lib/fit";
import { money } from "@/lib/format";

const SEARCH_FROM = 8;

export function CargarGastoForm({
  meId,
  users,
}: {
  meId: string;
  users: Array<{ id: string; username: string }>;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [pending, startTransition] = useTransition();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [payerId, setPayerId] = useState(meId);
  const [search, setSearch] = useState("");
  // Arranca solo con quien carga el gasto: la idea es sumar al resto después
  // -a mano o compartiendo el link de invitación-, no tener a todo el grupo
  // adentro por default.
  const [selected, setSelected] = useState<string[]>([meId]);
  const [error, setError] = useState<string | null>(null);

  const amountNumber = parseAmountInput(amount);
  const each = selected.length ? Math.ceil(amountNumber / selected.length) : 0;
  const everyone = selected.length === users.length;
  const q = search.trim().toLowerCase();
  const shown = users.filter((u) => u.username.toLowerCase().includes(q));
  const nameOf = (u: { id: string; username: string }) => (u.id === meId ? "Vos" : u.username);

  function toggle(id: string) {
    setError(null);
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function close() {
    if (window.history.length > 1) router.back();
    else router.replace("/inicio");
  }

  function handleSubmit() {
    setError(null);
    if (amountNumber <= 0) return setError("Falta el monto");
    if (!description.trim()) return setError("Falta qué fue");
    if (selected.length === 0) return setError("Elegí al menos una persona");

    startTransition(async () => {
      try {
        await createExpense({
          description,
          amount: amountNumber,
          payerId,
          participantIds: selected,
        });
        showToast("Gasto cargado");
        router.replace("/gastos");
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo guardar el gasto");
      }
    });
  }

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      <header className="page-top flex items-center justify-between bg-hero px-5 text-onhero">
        <h1 className="text-[20px] font-bold">Cargar gasto</h1>
        <button
          type="button"
          aria-label="Cerrar"
          onClick={close}
          className="-mr-2.5 grid h-11 w-11 cursor-pointer place-items-center"
        >
          <Close size={24} />
        </button>
      </header>

      <div className="bg-hero px-5 pt-1 pb-4 text-onhero">
        <label htmlFor="monto" className="text-[16px] font-medium text-onhero2">
          ¿Cuánto fue?
        </label>
        <div
          className="headline mt-1 flex items-baseline leading-[0.86]"
          style={{ fontSize: fitSize(`$${amount || "0"}`, 335, 104) }}
        >
          <span aria-hidden className={amount ? "" : "text-onhero/35"}>
            $
          </span>
          <input
            id="monto"
            value={amount}
            onChange={(e) => {
              setError(null);
              setAmount(formatAmountInput(e.target.value));
            }}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            className="w-full min-w-0 bg-transparent outline-none placeholder:text-onhero/35"
            style={{ font: "inherit", letterSpacing: "inherit" }}
          />
        </div>
      </div>

      <div className="px-5 pt-4">
        <label htmlFor="que" className="block text-[16px] font-medium text-muted">
          ¿Qué fue?
        </label>
        <input
          id="que"
          value={description}
          onChange={(e) => {
            setError(null);
            setDescription(e.target.value);
          }}
          autoComplete="off"
          placeholder="Asado, cancha, pelotas"
          className="h-12 w-full rounded-none border-b-2 border-ink bg-transparent text-[22px] font-semibold outline-none placeholder:font-normal placeholder:text-muted"
        />

        <div className="mt-5 text-[16px] font-medium text-muted">¿Quién puso la plata?</div>
        <div className="-mx-5 mt-2 flex gap-1.5 overflow-x-auto px-5 py-0.5 [scrollbar-width:none]">
          {users.map((u) => {
            const on = payerId === u.id;
            return (
              <button
                key={u.id}
                type="button"
                aria-pressed={on}
                data-testid="payer-chip"
                data-username={u.username}
                onClick={() => setPayerId(u.id)}
                className={`min-h-11 flex-none cursor-pointer rounded-full border-2 px-4 text-[16px] font-semibold whitespace-nowrap ${
                  on ? "border-wine bg-wine text-onwine" : "border-line2"
                }`}
              >
                {nameOf(u)}
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <span className="text-[16px] font-medium text-muted">¿Entre quiénes?</span>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setSelected(everyone ? [] : users.map((u) => u.id));
            }}
            className="-mr-2 min-h-11 cursor-pointer px-2 text-[16px] font-bold text-owed"
          >
            {everyone ? "Ninguno" : "Todos"}
          </button>
        </div>
        {users.length > SEARCH_FROM && (
          <div className="pb-3">
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder={`Buscar entre ${users.length} personas`}
            />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-0.5">
        {shown.map((u) => {
          const on = selected.includes(u.id);
          return (
            <button
              key={u.id}
              type="button"
              aria-pressed={on}
              data-testid="participant-option"
              data-username={u.username}
              onClick={() => toggle(u.id)}
              className={`relative flex min-h-14 w-full shrink-0 grow basis-auto cursor-pointer items-center justify-between gap-3 bg-off px-5 py-2 text-left transition-colors duration-200 ${
                on ? "text-ondue" : "text-muted"
              }`}
            >
              <span
                aria-hidden
                className="fill knit absolute inset-0 bg-due [transition-delay:0s] [transition-duration:0.3s]"
                style={{ scale: on ? "1 1" : "0 1" }}
              />
              <span
                className="headline relative min-w-0 leading-[0.92] break-words"
                style={{ fontSize: fitSize(nameOf(u), 210, 30) }}
              >
                {nameOf(u)}
              </span>
              <span
                className={`relative flex-none ${on && amountNumber > 0 ? "headline text-[30px] leading-[0.92]" : "text-[16px] font-medium"}`}
              >
                {!on ? "No participa" : amountNumber > 0 ? money(each) : "Participa"}
              </span>
            </button>
          );
        })}
        {shown.length === 0 && (
          <p className="px-5 py-4 text-[16px] text-muted">Nadie con ese nombre.</p>
        )}
      </div>

      <div className="sticky bottom-0 bg-paper px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
        <p
          role="status"
          className={`mb-2 text-center text-[16px] ${error ? "font-semibold text-owed" : "text-muted"}`}
        >
          {error ??
            `Entre ${selected.length}${amountNumber > 0 && selected.length ? `, ${money(each)} cada uno` : ""}`}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="min-h-14 w-full cursor-pointer rounded-full bg-rose text-[19px] font-bold text-onrose disabled:opacity-60"
        >
          {pending ? "Guardando…" : amountNumber > 0 ? `Cargar ${money(amountNumber)}` : "Cargar gasto"}
        </button>
      </div>
    </form>
  );
}
