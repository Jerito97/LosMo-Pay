import Link from "next/link";
import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { computeBalances, netTotal } from "@/lib/balances";
import { ageTurning, daysUntilNextBirthday } from "@/lib/dates";
import { isZeroMoney, money } from "@/lib/format";
import { peopleIn, simplifyDebts } from "@/lib/simplify";
import { InicioHeaderActions } from "@/components/inicio/InicioHeaderActions";
import { DebtBands } from "@/components/inicio/DebtBands";
import { RollingMoney } from "@/components/motion/RollingMoney";
import { ArrowRight } from "@/components/ui/icons";

export default async function InicioPage() {
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const balance = computeBalances(me.id, expenses, payments);
  const net = netTotal(balance);

  const debts = users
    .map((u) => ({ id: u.id, name: u.username, alias: u.alias, amount: balance[u.id] ?? 0 }))
    .filter((d) => !isZeroMoney(d.amount));

  const plan = simplifyDebts(users.map((u) => u.id), expenses, payments);
  const showPlan =
    plan.transfers < plan.debts && plan.steps.some((step) => peopleIn(step).includes(me.id));
  const myTransfers = plan.steps.filter((step) => step.from === me.id || step.to === me.id);
  const onlyTransfer = myTransfers.length === 1 && debts.length > 1 ? myTransfers[0] : null;
  // Ya hizo lo suyo: lo que le queda abierto se cancela con lo que falta que
  // transfieran los demás. Sin aclararlo, las franjas invitan a pagar de más.
  const waitingOnOthers = debts.length > 0 && isZeroMoney(net) && myTransfers.length === 0;
  const nameOf = (id: string | null) => users.find((u) => u.id === id)?.username ?? "?";

  const birthdays = users.filter((u) => daysUntilNextBirthday(u.birthday) === 0);

  return (
    <>
      <header className="page-top flex items-center justify-between gap-3 bg-hero px-5 text-onhero">
        <span className="min-w-0 truncate text-[17px] font-semibold">Hola, {me.username}</span>
        <InicioHeaderActions
          meId={me.id}
          username={me.username}
          alias={me.alias}
          birthdayLabel={me.birthday}
        />
      </header>

      <div className="bg-hero -mb-px px-5 pt-1.5 pb-3 text-onhero">
        <div className="text-[18px] font-medium text-onhero2">
          {isZeroMoney(net) ? "Tu saldo" : net < 0 ? "En total debés" : "En total te deben"}
        </div>
        <h1 className="headline mt-2.5">
          <RollingMoney amount={net} />
        </h1>
      </div>

      {birthdays.map((person) => (
        <Link
          key={person.id}
          href="/personas?ver=cumples"
          className="flex items-center justify-between gap-3 bg-rose px-5 py-3.5 text-onrose"
        >
          <span className="min-w-0 text-[17px] font-medium">
            {person.id === me.id ? (
              <b className="font-bold">¡Feliz cumple!</b>
            ) : (
              <>
                Hoy cumple <b className="font-bold">{person.username}</b>
              </>
            )}
          </span>
          <span className="flex-none text-[17px] font-bold">{ageTurning(person.birthday)} años</span>
        </Link>
      ))}

      <DebtBands debts={debts} openFirst={!waitingOnOthers} />

      {(showPlan || waitingOnOthers) && (
        <Link
          href="/transferencias"
          transitionTypes={["nav-forward"]}
          className="flex min-h-14 items-center justify-between gap-3.5 px-5 py-2.5 text-[16px] leading-[1.3]"
        >
          <span>
            {waitingOnOthers ? (
              <>
                <b className="font-bold">No te toca transferir nada.</b> Lo que debés y lo que te
                deben se compensa entre todos.
              </>
            ) : onlyTransfer ? (
              <>
                <b className="font-bold">Resolvelo con una sola transferencia:</b>{" "}
                {onlyTransfer.from === me.id
                  ? `${money(onlyTransfer.amount)} a ${nameOf(onlyTransfer.to)}.`
                  : `${nameOf(onlyTransfer.from)} te pasa ${money(onlyTransfer.amount)}.`}
              </>
            ) : (
              <>
                <b className="font-bold">Menos transferencias:</b> el grupo queda a mano con{" "}
                {plan.transfers} en vez de {plan.debts}.
              </>
            )}
          </span>
          <ArrowRight />
        </Link>
      )}
    </>
  );
}
