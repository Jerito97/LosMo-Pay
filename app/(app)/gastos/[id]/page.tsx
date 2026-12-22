import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { ledgerBetween, pendingAmount, shareOf, suggestedCollect } from "@/lib/balances";
import { isZeroMoney, money, relativeDateLabel, timeAgo } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { Card, WineCard } from "@/components/ui/Card";
import { AliasCopyCard } from "@/components/personas/AliasCopyCard";
import { DeleteExpenseButton } from "@/components/gastos/DeleteExpenseButton";
import { JoinLeaveExpenseButton } from "@/components/gastos/JoinLeaveExpenseButton";
import { EditParticipantsButton } from "@/components/gastos/EditParticipantsButton";
import { EditExpenseButton } from "@/components/gastos/EditExpenseButton";
import { ShareExpenseButton } from "@/components/gastos/ShareExpenseButton";
import { PayMyShareButton } from "@/components/gastos/PayMyShareButton";
import { CollectShareButton } from "@/components/gastos/CollectShareButton";
import { ExpenseMenuButton } from "@/components/gastos/ExpenseMenuButton";
import { InviteJoinPrompt } from "@/components/gastos/InviteJoinPrompt";

export default async function GastoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ invite?: string }>;
}) {
  const { id } = await params;
  const { invite } = await searchParams;
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const expense = expenses.find((e) => e.id === id);
  if (!expense) notFound();

  const usersById = new Map(users.map((u) => [u.id, u]));
  const payer = usersById.get(expense.payerId);
  const share = shareOf(expense);
  const iParticipate = expense.participantIds.includes(me.id);
  const canManage = me.isAdmin || expense.createdBy === me.id;
  const iAmPayer = expense.payerId === me.id;
  const others = expense.participantIds.filter((participantId) => participantId !== me.id);
  const toCollect = iAmPayer ? pendingAmount(me.id, expense, expenses, payments) : 0;
  // Se paga el total entre las dos personas, no la parte de este gasto: puede
  // haber otros gastos o pagos de por medio.
  const netWithPayer =
    iParticipate && !iAmPayer ? ledgerBetween(me.id, expense.payerId, expenses, payments).amount : 0;
  const payerName = payer?.username ?? "esa persona";
  const editor = expense.updatedBy ? usersById.get(expense.updatedBy) : null;

  return (
    <div className="px-[18px] pt-14 pb-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/gastos"
          className="ml-1 text-[11px] font-bold tracking-[0.14em] text-accent uppercase"
        >
          ← Gastos
        </Link>
        {(canManage || iParticipate) && (
          <ExpenseMenuButton>
            {canManage ? (
              <>
                <EditExpenseButton
                  expenseId={expense.id}
                  currentDescription={expense.description}
                  currentAmount={expense.amount}
                />
                <EditParticipantsButton
                  expenseId={expense.id}
                  meId={me.id}
                  users={users.map((u) => ({ id: u.id, username: u.username }))}
                  currentParticipantIds={expense.participantIds}
                />
                <DeleteExpenseButton expenseId={expense.id} />
              </>
            ) : (
              <JoinLeaveExpenseButton expenseId={expense.id} isParticipant />
            )}
          </ExpenseMenuButton>
        )}
      </div>
      <h1 className="mx-1 mt-3.5 font-[family-name:var(--font-display)] text-[32px] leading-tight font-normal">
        {expense.description}
      </h1>
      <div className="mx-1 mt-2 text-[12.5px] text-muted">
        {relativeDateLabel(expense.expenseDate)} ·{" "}
        {expense.payerId === me.id ? "lo pagaste vos" : `lo pagó ${payer?.username ?? "?"}`}
      </div>
      {expense.updatedAt && (
        <div className="mx-1 mt-0.5 text-[11.5px] text-faint">
          Editado por {expense.updatedBy === me.id ? "vos" : (editor?.username ?? "?")}{" "}
          {timeAgo(new Date(expense.updatedAt))}
        </div>
      )}

      <WineCard className="mt-4">
        <div className="text-[10px] font-bold tracking-[0.18em] text-onwine3 uppercase">Monto</div>
        <div className="mt-1.5 font-[family-name:var(--font-display)] text-[44px] leading-[0.95]">
          {money(expense.amount)}
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-2.5 border-t border-[rgba(247,233,228,0.28)] pt-3 text-[14px]">
          <span className="text-onwine2">Tu parte de este gasto</span>
          <span className="font-semibold">{iParticipate ? money(share) : "No participás"}</span>
        </div>
      </WineCard>

      {iAmPayer && others.length > 0 && (
        <Card className="mt-3.5">
          <div className="text-[13px] font-semibold text-muted">
            {toCollect > 0 ? "Te falta cobrar de este gasto" : "No te falta cobrar nada de este gasto"}
          </div>
          <div className="mt-1.5 font-[family-name:var(--font-display)] text-[30px] leading-none">
            {toCollect > 0 ? money(toCollect) : "Saldado"}
          </div>
        </Card>
      )}

      {iParticipate && !iAmPayer && (
        <Card className="mt-3.5">
          <div className="text-[13px] font-semibold text-muted">
            {isZeroMoney(netWithPayer)
              ? `Estás al día con ${payerName}`
              : netWithPayer < 0
                ? `En total le debés a ${payerName}`
                : `En total ${payerName} te debe a vos`}
          </div>
          <div
            className="mt-1.5 font-[family-name:var(--font-display)] text-[30px] leading-none"
            style={{ color: netWithPayer < 0 ? "var(--rose)" : "var(--ink)" }}
          >
            {isZeroMoney(netWithPayer) ? "Saldado" : money(netWithPayer)}
          </div>
          {!isZeroMoney(netWithPayer) && Math.round(netWithPayer) !== -share && (
            <div className="mt-2 text-[12px] text-muted">
              Cuenta todos los gastos y pagos entre ustedes, no solo este.
            </div>
          )}
          {payer && netWithPayer < 0 && !isZeroMoney(netWithPayer) && (
            <>
              <div className="mt-4 text-[13px] font-semibold text-muted">Alias de {payerName}</div>
              <AliasCopyCard alias={payer.alias} />
              <div className="mt-2.5">
                <PayMyShareButton
                  payerId={payer.id}
                  payerName={payerName}
                  amount={Math.abs(netWithPayer)}
                />
              </div>
            </>
          )}
        </Card>
      )}

      {!iParticipate && !canManage && (
        <div className="mt-3.5">
          <JoinLeaveExpenseButton expenseId={expense.id} isParticipant={false} />
        </div>
      )}

      <div className="mt-6 flex items-baseline justify-between gap-2.5 px-1">
        <span className="font-[family-name:var(--font-display)] text-[23px]">Participan</span>
        <span className="text-[10px] font-bold tracking-[0.14em] text-faint uppercase">
          {expense.participantIds.length} persona{expense.participantIds.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="mt-2.5 flex flex-col gap-2.5">
        {expense.participantIds.map((participantId) => {
          const user = usersById.get(participantId);
          const isPayer = participantId === expense.payerId;
          const name = user?.username ?? "esa persona";
          const showStatus = iAmPayer && !isPayer;
          const ledgerAmount = showStatus
            ? ledgerBetween(me.id, participantId, expenses, payments).amount
            : 0;
          const owesMe = ledgerAmount > 0 && !isZeroMoney(ledgerAmount);
          const iOweThem = ledgerAmount < 0 && !isZeroMoney(ledgerAmount);
          return (
            <div
              key={participantId}
              className="flex flex-col gap-1.5 rounded-2xl border border-line bg-card p-3.5 shadow-[0_2px_8px_rgba(43,16,21,0.04)]"
            >
              <div className="flex items-center gap-3">
                <Avatar name={user?.username ?? "?"} userId={participantId} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-semibold">
                    {participantId === me.id ? `${user?.username} (vos)` : user?.username}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-muted">
                    {isPayer ? "puso el total" : "le corresponde"}
                  </span>
                </span>
                <span className="flex flex-none flex-col items-end gap-1.5">
                  <span
                    className="text-[15px] font-semibold"
                    style={{ color: isPayer ? "var(--brand-ink)" : "var(--ink)" }}
                  >
                    {money(isPayer ? expense.amount : share)}
                  </span>
                  {showStatus &&
                    (owesMe ? (
                      <CollectShareButton
                        participantId={participantId}
                        participantName={name}
                        amount={suggestedCollect(share, ledgerAmount)}
                      />
                    ) : (
                      <span className="rounded-full border border-line2 px-2 py-1 text-[11px] font-semibold text-muted">
                        Saldado
                      </span>
                    ))}
                </span>
              </div>
              {owesMe && ledgerAmount < share && (
                <div className="pl-[48px] text-[12px] text-muted">
                  Le falta pagarte {money(ledgerAmount)}.
                </div>
              )}
              {iOweThem && (
                <div className="pl-[48px] text-[12px] text-muted">
                  No hace falta cobrarle: en total le debés vos {money(ledgerAmount)}.
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <ShareExpenseButton
          expenseId={expense.id}
          description={expense.description}
          amount={expense.amount}
        />
      </div>

      {invite === "1" && !iParticipate && (
        <InviteJoinPrompt
          expenseId={expense.id}
          description={expense.description}
          amount={expense.amount}
        />
      )}
    </div>
  );
}
