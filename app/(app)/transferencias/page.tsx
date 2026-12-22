import Link from "next/link";
import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { money } from "@/lib/format";
import { peopleIn, simplifyDebts, stepKey, type Step } from "@/lib/simplify";
import { StepCard } from "@/components/transferencias/StepCard";

export default async function TransferenciasPage() {
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const usersById = new Map(users.map((u) => [u.id, u]));
  const nameOf = (id: string) => usersById.get(id)?.username ?? "?";
  const plan = simplifyDebts(users.map((u) => u.id), expenses, payments);

  const isMine = (step: Step) =>
    step.from ? step.from === me.id || step.to === me.id : peopleIn(step).includes(me.id);
  const steps = [...plan.steps].sort((a, b) => b.amount - a.amount);
  const mine = steps.filter(isMine);
  const others = steps.filter((step) => !isMine(step));

  return (
    <div className="px-[18px] pt-14 pb-10">
      <Link
        href="/inicio"
        className="ml-1 text-[11px] font-bold tracking-[0.14em] text-accent uppercase"
      >
        ← Inicio
      </Link>
      <h1 className="mx-1 mt-3.5 font-[family-name:var(--font-display)] text-[32px] leading-tight font-normal">
        Menos transferencias
      </h1>

      {plan.steps.length === 0 ? (
        <p className="mx-1 mt-3 text-[14px] text-muted">Están todos a mano. No hay nada que transferir.</p>
      ) : (
        <p className="mx-1 mt-3 text-[14px] leading-relaxed text-muted">
          Si le debés a alguien que a su vez le debe a otro, la plata puede ir directo.{" "}
          {plan.transfers < plan.debts
            ? `Así el grupo queda a mano con ${plan.transfers} transferencia${plan.transfers === 1 ? "" : "s"} en vez de ${plan.debts}. Nadie paga de más.`
            : "Ahora no hay nada para acortar: estas son las que faltan."}
        </p>
      )}

      {mine.length > 0 && (
        <section>
          <h2 className="mt-6.5 px-1 font-[family-name:var(--font-display)] text-[23px] font-normal">
            Te toca a vos
          </h2>
          <div className="mt-3 flex flex-col gap-2.5">
            {mine.map((step) => {
              const otherId = step.from === me.id ? step.to : step.from;
              const other = otherId ? usersById.get(otherId) : undefined;
              return (
                <StepCard
                  key={stepKey(step)}
                  stepKey={stepKey(step)}
                  kind={!step.from ? "loop" : step.from === me.id ? "pay" : "collect"}
                  amount={step.amount}
                  other={other ? { id: other.id, name: other.username, alias: other.alias } : null}
                  legs={step.legs.map((leg) => ({
                    from: leg.from === me.id ? "Vos" : nameOf(leg.from),
                    to: leg.to === me.id ? "vos" : nameOf(leg.to),
                    amount: leg.amount,
                  }))}
                />
              );
            })}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section>
          <h2 className="mt-6.5 px-1 font-[family-name:var(--font-display)] text-[23px] font-normal">
            El resto del grupo
          </h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card px-3.5">
            {others.map((step) => (
              <li key={stepKey(step)} className="flex items-baseline justify-between gap-3 py-3.5">
                <span className="min-w-0 text-[14.5px]">
                  {step.from && step.to ? (
                    <>
                      <span className="font-semibold">{nameOf(step.from)}</span> le paga a{" "}
                      <span className="font-semibold">{nameOf(step.to)}</span>
                    </>
                  ) : (
                    <>Se cancela solo entre {peopleIn(step).map(nameOf).join(", ")}</>
                  )}
                </span>
                <span className="flex-none text-[15px] font-semibold">{money(step.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
