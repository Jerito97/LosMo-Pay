import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { balanceLookup, myEffect, pendingAmount, shareLeft, shareOf } from "@/lib/balances";
import { relativeDateLabel } from "@/lib/format";
import { GastosExpenseList } from "@/components/gastos/GastosExpenseList";

export default async function GastosPage() {
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const usersById = new Map(users.map((u) => [u.id, u]));
  const balance = balanceLookup(expenses, payments);

  const rows = expenses.map((expense) => {
    const share = shareOf(expense);
    return {
      id: expense.id,
      description: expense.description,
      amount: expense.amount,
      payer:
        expense.payerId === me.id
          ? "Pagaste vos"
          : `Pagó ${usersById.get(expense.payerId)?.username ?? "?"}`,
      dateLabel: relativeDateLabel(expense.expenseDate),
      involved: myEffect(expense, me.id) !== 0,
      pending: pendingAmount(me.id, expense, balance),
      paid: expense.participantIds.map((id) => 1 - shareLeft(expense, id, balance) / share),
    };
  });

  return <GastosExpenseList rows={rows} />;
}
