import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants } from "@/lib/data/queries";
import { sortByRecentExpenseActivity } from "@/lib/recency";
import { CargarGastoForm } from "@/components/gastos/CargarGastoForm";

export default async function CargarPage() {
  const me = await requireCurrentUser();
  const [users, expenses] = await Promise.all([getAllUsers(), getExpensesWithParticipants()]);

  const sorted = sortByRecentExpenseActivity(users, expenses);
  const people = [...sorted.filter((u) => u.id === me.id), ...sorted.filter((u) => u.id !== me.id)];

  return (
    <CargarGastoForm
      meId={me.id}
      users={people.map((u) => ({ id: u.id, username: u.username }))}
    />
  );
}
