import Link from "next/link";
import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { computeBalances, netTotal } from "@/lib/balances";
import { daysUntilNextBirthday, ageTurning } from "@/lib/dates";
import {
  balanceFontSizeClass,
  formatBirthdayShort,
  initials,
  isZeroMoney,
  signedMoney,
  todayLabel,
} from "@/lib/format";
import { peopleIn, simplifyDebts } from "@/lib/simplify";
import { sortByRecentExpenseActivity } from "@/lib/recency";
import { InicioHeaderActions } from "@/components/inicio/InicioHeaderActions";
import { InicioFeed } from "@/components/inicio/InicioFeed";
import { PendingDebts } from "@/components/inicio/PendingDebts";
import { GastosFabTrigger } from "@/components/gastos/GastosFabTrigger";
import { WineCard } from "@/components/ui/Card";

export default async function InicioPage() {
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const balance = computeBalances(me.id, expenses, payments);
  const net = netTotal(balance);
  const netLabel = net === 0 ? "Al día" : signedMoney(net);

  const debts = users
    .map((u) => ({ id: u.id, name: u.username, alias: u.alias, amount: balance[u.id] ?? 0 }))
    .filter((d) => !isZeroMoney(d.amount));

  const plan = simplifyDebts(users.map((u) => u.id), expenses, payments);
  const showPlan =
    plan.transfers < plan.debts && plan.steps.some((step) => peopleIn(step).includes(me.id));

  const withDays = users.map((u) => ({
    ...u,
    days: daysUntilNextBirthday(u.birthday),
    age: ageTurning(u.birthday),
  }));

  const today = withDays.find((u) => u.days === 0);
  const feed = withDays
    .filter((u) => u.days > 0)
    .sort((a, b) => a.days - b.days)
    .map((u) => ({
      id: u.id,
      name: u.id === me.id ? `${u.username} (vos)` : u.username,
      days: u.days,
      dateShort: formatBirthdayShort(u.birthday),
      ageLabel: `cumple ${u.age}`,
    }));

  return (
    <div className="px-[18px] pt-14 pb-[172px]">
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <div className="text-[10px] font-bold tracking-[0.18em] text-accent uppercase">
            {todayLabel()}
          </div>
          <h1 className="mt-2.5 font-[family-name:var(--font-display)] text-[36px] leading-[1.02] font-normal">
            Hola, {me.username}.
          </h1>
        </div>
        <InicioHeaderActions
          meId={me.id}
          username={me.username}
          alias={me.alias}
          birthdayLabel={me.birthday}
        />
      </div>

      <Link href="/gastos" className="mt-4.5 block">
        <WineCard>
          <span className="flex items-baseline justify-between gap-2.5">
            <span className="text-[10px] font-bold tracking-[0.18em] text-onwine3 uppercase">
              Tu saldo
            </span>
            <span className="text-[11.5px] text-onwine2">
              {net > 0 ? "te deben" : net < 0 ? "debés" : "sin deudas abiertas"}
            </span>
          </span>
          <span className="mt-1.5 flex items-end justify-between gap-2.5">
            <span
              className={`font-[family-name:var(--font-display)] ${balanceFontSizeClass(netLabel)} leading-[0.95] whitespace-nowrap`}
            >
              {netLabel}
            </span>
            <span className="flex-none pb-1.5 text-[16px] text-onwine3">→</span>
          </span>
        </WineCard>
      </Link>

      {today && (
        <Link
          href="/fechas"
          className="mt-2.5 flex items-center gap-3.5 rounded-[18px] bg-rose p-3.5"
        >
          <span className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-full bg-wine text-[14px] font-bold text-onwine">
            {initials(today.username)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold tracking-[0.18em] text-white uppercase">
              Hoy cumple
            </span>
            <span className="mt-1 block font-[family-name:var(--font-display)] text-[23px] leading-tight text-white">
              {today.username} · cumple {today.age}
            </span>
          </span>
          <span className="flex-none text-[16px] text-white">→</span>
        </Link>
      )}

      {showPlan && (
        <Link
          href="/transferencias"
          className="mt-2.5 flex items-center gap-3 rounded-2xl border border-line bg-card p-3.5 shadow-[0_2px_8px_rgba(43,16,21,0.04)]"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[15.5px] font-semibold">Menos transferencias</span>
            <span className="mt-0.5 block text-[12.5px] text-muted">
              El grupo queda a mano con {plan.transfers} en vez de {plan.debts}.
            </span>
          </span>
          <span className="flex-none text-[16px] text-accent">→</span>
        </Link>
      )}

      <PendingDebts debts={debts} />

      <InicioFeed people={feed} />

      <GastosFabTrigger
        meId={me.id}
        users={sortByRecentExpenseActivity(users, expenses).map((u) => ({
          id: u.id,
          username: u.username,
        }))}
      />
    </div>
  );
}
