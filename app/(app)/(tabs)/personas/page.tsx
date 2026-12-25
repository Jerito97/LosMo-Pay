import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { computeBalances } from "@/lib/balances";
import { ageTurning, daysUntilNextBirthday, nowInArgentina } from "@/lib/dates";
import { formatBirthdayFull } from "@/lib/format";
import { GrupoClient } from "@/components/grupo/GrupoClient";

function whenLabel(days: number, birthday: string): string {
  if (days === 0) return "Hoy cumple";
  if (days === 1) return "Mañana cumple";
  if (days < 7) {
    const date = nowInArgentina();
    date.setUTCDate(date.getUTCDate() + days);
    const weekday = date.toLocaleDateString("es-AR", { weekday: "long", timeZone: "UTC" });
    return `El ${weekday} cumple`;
  }
  return `El ${birthday} cumple`;
}

export default async function GrupoPage({
  searchParams,
}: {
  searchParams: Promise<{ ver?: string }>;
}) {
  const { ver } = await searchParams;
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const balance = computeBalances(me.id, expenses, payments);
  const people = users.map((u) => ({
    id: u.id,
    name: u.username,
    isMe: u.id === me.id,
    // Saldo entre vos y esta persona puntual, no el de esa persona contra
    // todo el grupo.
    net: balance[u.id] ?? 0,
    birthday: formatBirthdayFull(u.birthday),
    days: daysUntilNextBirthday(u.birthday),
    age: ageTurning(u.birthday),
    month: Number(u.birthday.slice(5, 7)),
    day: Number(u.birthday.slice(8, 10)),
  }));

  const soonest = Math.min(...people.map((p) => p.days));
  const next = people.filter((p) => p.days === soonest);

  return (
    <>
      <header className="page-top px-5 pb-4.5">
        <h1 className="headline text-[44px] leading-none">Grupo</h1>
      </header>

      {next.map((p) => (
        <div
          key={p.id}
          className="flex items-center justify-between gap-3.5 bg-rose px-5 py-5 text-onrose"
        >
          <span className="min-w-0">
            <span className="block text-[17px] font-medium">{whenLabel(p.days, p.birthday)}</span>
            <span className="headline block text-[38px] leading-[1.02] break-words">
              {p.isMe ? `${p.name} (vos)` : p.name}
            </span>
          </span>
          <span className="flex-none text-right">
            <span className="headline block text-[52px] leading-[0.95]">{p.age}</span>
            <span className="block text-[17px] font-medium">años</span>
          </span>
        </div>
      ))}

      <GrupoClient key={ver} people={people} initialView={ver === "cumples" ? "cumples" : "todos"} />
    </>
  );
}
