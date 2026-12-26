import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { computeBalances } from "@/lib/balances";
import { isZeroMoney, money } from "@/lib/format";
import { peopleIn, simplifyDebts, stepKey, type Step } from "@/lib/simplify";
import { StepBand } from "@/components/transferencias/StepBand";
import { BackLink } from "@/components/ui/BackLink";
import { ArrowRight } from "@/components/ui/icons";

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

  const debts = Object.entries(computeBalances(me.id, expenses, payments))
    .filter(([, amount]) => !isZeroMoney(amount))
    .sort((a, b) => a[1] - b[1]);

  return (
    <div className="flex flex-1 flex-col">
      <div className="page-top bg-hero px-5 text-onhero">
        <BackLink href="/inicio">Inicio</BackLink>
      </div>
      <h1 className="headline -mb-px bg-hero px-5 pt-3 pb-5 text-[46px] leading-[0.88] text-onhero">
        {plan.steps.length === 0
          ? "Están todos a mano"
          : mine.length === 1 && mine[0].from
            ? "Una transferencia y listo"
            : "Menos transferencias"}
      </h1>

      <div className="flex flex-col gap-[3px]">
        {mine.map((step) => {
          const otherId = step.from === me.id ? step.to : step.from;
          const other = otherId ? usersById.get(otherId) : undefined;
          return (
            <StepBand
              key={stepKey(step)}
              stepKey={stepKey(step)}
              kind={!step.from ? "loop" : step.from === me.id ? "pay" : "collect"}
              amount={step.amount}
              other={other ? { name: other.username, alias: other.alias } : null}
              legs={step.legs.map((leg) => ({
                from: leg.from === me.id ? "Vos" : nameOf(leg.from),
                to: leg.to === me.id ? "vos" : nameOf(leg.to),
                amount: leg.amount,
              }))}
            />
          );
        })}
      </div>

      {mine.length > 0 && debts.length > 1 && (
        <section className="mt-[3px] bg-due2 px-5 py-4.5 text-ondue">
          <h2 className="mb-1 text-[18px] font-bold">De dónde sale</h2>
          <dl className="text-[17px] font-medium">
            {debts.map(([id, amount]) => (
              <div key={id} className="flex justify-between gap-3 py-1.5">
                <dt className="min-w-0 break-words">
                  {amount < 0 ? `Le debés a ${nameOf(id)}` : `Te debe ${nameOf(id)}`}
                </dt>
                <dd className="flex-none tabular-nums">
                  {amount < 0 ? "−" : "+"}
                  {money(amount)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="px-5 pt-5 pb-10">
        {others.length > 0 && (
          <h2 className="text-[18px] font-bold">
            {mine.length > 0 ? "Lo que le toca al resto" : "A vos no te toca nada"}
          </h2>
        )}
        <p className="mt-1 text-[16px] leading-snug text-muted">
          {plan.steps.length === 0
            ? "No hay nada que transferir."
            : plan.transfers < plan.debts
              ? `Con ${plan.transfers} ${plan.transfers === 1 ? "transferencia" : "transferencias"} quedan todos a mano. Sin esto son ${plan.debts}. Nadie paga de más.`
              : "Ahora no hay nada para acortar: estas son las que faltan."}
        </p>
        {plan.transfers < plan.debts && debts.length > 1 && (
          <p className="mt-2 text-[16px] leading-snug text-muted">
            Lo que te quede abierto con cada uno se cancela solo cuando los demás marquen las suyas.
          </p>
        )}
        <ul className="mt-2">
          {others.map((step) => (
            <li key={stepKey(step)} className="flex items-center justify-between gap-3 py-2 text-[17px]">
              {step.from && step.to ? (
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 font-semibold">
                  {nameOf(step.from)}
                  <ArrowRight size={17} />
                  <span className="sr-only">le paga a</span>
                  {nameOf(step.to)}
                </span>
              ) : (
                <span className="min-w-0">
                  Se cancela solo entre {peopleIn(step).map(nameOf).join(", ")}
                </span>
              )}
              <span className="flex-none font-bold">{money(step.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
