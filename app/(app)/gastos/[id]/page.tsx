import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import {
  balanceLookup,
  ledgerBetween,
  openRows,
  pendingAmount,
  shareLeft,
  shareOf,
  type LedgerRow,
} from "@/lib/balances";
import { fitSize } from "@/lib/fit";
import { dateInSentence, isZeroMoney, money, timeAgo } from "@/lib/format";
import { BackLink } from "@/components/ui/BackLink";
import { CopyAliasButton } from "@/components/ui/CopyAliasButton";
import { DeleteExpenseButton } from "@/components/gastos/DeleteExpenseButton";
import { JoinLeaveExpenseButton } from "@/components/gastos/JoinLeaveExpenseButton";
import { EditParticipantsButton } from "@/components/gastos/EditParticipantsButton";
import { EditExpenseButton } from "@/components/gastos/EditExpenseButton";
import { ShareExpenseButton } from "@/components/gastos/ShareExpenseButton";
import { QuickSettleButton } from "@/components/gastos/QuickSettleButton";
import { ExpenseMenuButton } from "@/components/gastos/ExpenseMenuButton";
import { InviteJoinPrompt } from "@/components/gastos/InviteJoinPrompt";

const MAX_ROWS = 5;

// Solo al entrar o volver: cuando llegan los datos, la animación ya pasó.
const UNFOLD = { "nav-forward": "unfold", "nav-back": "unfold", default: "none" };

export default async function GastoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ invite?: string }>;
}) {
  const { id } = await params;
  const { invite } = await searchParams;
  const [me, users, expenses, payments] = await Promise.all([
    requireCurrentUser(),
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const expense = expenses.find((e) => e.id === id);
  if (!expense) notFound();

  const usersById = new Map(users.map((u) => [u.id, u]));
  const nameOf = (userId: string) => usersById.get(userId)?.username ?? "?";
  const share = shareOf(expense);
  const balance = balanceLookup(expenses, payments);
  const payer = usersById.get(expense.payerId);
  const iAmPayer = expense.payerId === me.id;
  const iParticipate = expense.participantIds.includes(me.id);
  const canManage = me.isAdmin || expense.createdBy === me.id;

  const others = expense.participantIds
    .filter((userId) => userId !== expense.payerId)
    .sort((a, b) => Number(b === me.id) - Number(a === me.id));
  const toCollect = iAmPayer ? pendingAmount(me.id, expense, balance) : 0;

  // Se paga el total entre las dos personas, no la parte de este gasto: puede
  // haber otros gastos o pagos de por medio.
  const ledger =
    iParticipate && !iAmPayer
      ? ledgerBetween(me.id, expense.payerId, expenses, payments)
      : { amount: 0, rows: [] };
  const net = ledger.amount;
  const settledWithPayer = isZeroMoney(net);
  const sign = net < 0 ? -1 : 1;
  const signed = (amount: number) => `${amount * sign < 0 ? "−" : ""}${money(amount)}`;
  const open = openRows(ledger.rows);
  const shown = open.length > MAX_ROWS ? open.slice(0, MAX_ROWS - 1) : open;
  const older = open.slice(shown.length);

  return (
    <div className="flex flex-1 flex-col">
      <div className="page-top flex items-center justify-between gap-2 bg-hero px-5 text-onhero">
        <BackLink href="/gastos">Gastos</BackLink>
        <div className="flex items-center gap-0.5">
          <ShareExpenseButton
            expenseId={expense.id}
            description={expense.description}
            amount={expense.amount}
          />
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
      </div>

      <div className="bg-hero px-5 pt-4 pb-5 text-onhero">
        <h1 className="headline leading-[0.88] break-words" style={{ fontSize: fitSize(expense.description, 345, 60, 34) }}>{expense.description}</h1>
        <p className="mt-2 text-[17px] leading-snug break-words text-onhero2">
          {iAmPayer ? "Pusiste" : `${nameOf(expense.payerId)} puso`} {money(expense.amount)}{" "}
          {dateInSentence(expense.expenseDate)}. Son {money(share)} cada uno.
        </p>
        {expense.updatedAt && (
          <p className="mt-1 text-[15px] text-onhero2">
            Editado por {expense.updatedBy === me.id ? "vos" : nameOf(expense.updatedBy ?? "")}{" "}
            {timeAgo(new Date(expense.updatedAt))}.
          </p>
        )}
      </div>

      <ViewTransition name={`gasto-${expense.id}`} share={UNFOLD} default="none">
        <div className="flex flex-1 flex-col gap-[3px]">
          <div className="flex min-h-[72px] knit shrink-0 grow basis-auto items-center justify-between gap-3 bg-wine px-5 py-3 text-onwine">
            <BandName name={iAmPayer ? "Vos" : nameOf(expense.payerId)}>
              {iAmPayer ? "Pusiste el total" : "Puso el total"}
            </BandName>
            <span className="headline flex-none text-[32px] leading-none">{money(expense.amount)}</span>
          </div>

          {others.map((userId) => {
            const left = shareLeft(expense, userId, balance);
            const done = left === 0;
            const owedToMe = iAmPayer ? balance(me.id, userId) : 0;
            const missing = `${userId === me.id ? "Te" : "Le"} ${left === 1 ? "falta" : "faltan"} ${money(left)}${
              left < share ? ` de ${money(share)}` : ""
            }`;
            return (
              <div
                key={userId}
                className={`relative flex min-h-[76px] shrink-0 grow basis-auto items-center justify-between gap-3 bg-due2 px-5 py-3 transition-colors duration-500 ${
                  done ? "text-onwine" : "text-ondue"
                }`}
              >
                <span
                  aria-hidden
                  className={`fill knit absolute inset-0 ${done ? "bg-wine" : "bg-due"}`}
                  style={{ scale: `${(share - left) / share} 1` }}
                />
                <BandName name={userId === me.id ? "Vos" : nameOf(userId)}>
                  {!done
                    ? missing
                    : owedToMe < 0 && !isZeroMoney(owedToMe)
                      ? `En total le debés vos ${money(owedToMe)}`
                      : "Saldado"}
                </BandName>
                {!done && iAmPayer && (
                  <QuickSettleButton
                    personId={userId}
                    personName={nameOf(userId)}
                    amount={left}
                    expectedNet={owedToMe}
                  />
                )}
              </div>
            );
          })}
        </div>
      </ViewTransition>

      <div className="px-5 pt-5 pb-[max(28px,env(safe-area-inset-bottom))]">
        {iAmPayer && (
          <Total label={toCollect > 0 ? "Te falta cobrar" : "Este gasto"}>
            {toCollect > 0 ? money(toCollect) : "Saldado"}
          </Total>
        )}

        {iParticipate && !iAmPayer && settledWithPayer && (
          <Total label={`Con ${nameOf(expense.payerId)}`}>Al día</Total>
        )}

        {iParticipate && !iAmPayer && !settledWithPayer && (
          <>
            <h2 className="mb-1.5 text-[20px] font-bold break-words">
              Lo que hay entre vos y {nameOf(expense.payerId)}
            </h2>
            <dl className="text-[17px] font-medium">
              {shown.map((row) => (
                <Line key={`${row.kind}-${row.id}`} label={rowLabel(row)}>
                  {signed(row.amount)}
                </Line>
              ))}
              {older.length > 0 && (
                <Line label={`${older.length} movimientos anteriores`}>
                  {signed(older.reduce((sum, row) => sum + row.amount, 0))}
                </Line>
              )}
            </dl>
            <div className="mt-1.5 border-t-2 border-ink pt-2.5">
              <Total label={net < 0 ? "Le debés" : "Te debe"}>{money(net)}</Total>
            </div>
            <div className="mt-3.5 flex gap-2 *:flex-1">
              {net < 0 && payer && <CopyAliasButton alias={payer.alias} />}
              <QuickSettleButton
                personId={expense.payerId}
                personName={nameOf(expense.payerId)}
                amount={Math.abs(net)}
                expectedNet={net}
              />
            </div>
          </>
        )}

        {!iParticipate && !iAmPayer && (
          <>
            <p className="text-[17px] text-muted">No participás de este gasto.</p>
            <div className="mt-3">
              <JoinLeaveExpenseButton expenseId={expense.id} isParticipant={false} />
            </div>
          </>
        )}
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

function rowLabel(row: LedgerRow): string {
  if (row.kind === "expense") return row.label;
  if (row.label !== "Pago") return row.label;
  return row.amount > 0 ? "Le pagaste" : "Te pagó";
}

function BandName({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <span className="relative min-w-0">
      <span className="headline block leading-[0.9] break-words" style={{ fontSize: fitSize(name, 190, 36, 22) }}>
        {name}
      </span>
      <span className="mt-1 block text-[16px] font-medium">{children}</span>
    </span>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1.5">
      <dt className="min-w-0 break-words">{label}</dt>
      <dd className="flex-none tabular-nums">{children}</dd>
    </div>
  );
}

function Total({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 text-[19px] font-bold break-words">{label}</span>
      <span className="headline text-[52px] leading-[0.88] whitespace-nowrap">{children}</span>
    </div>
  );
}
