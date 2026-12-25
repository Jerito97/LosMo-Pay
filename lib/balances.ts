// Réplica de balances()/ledgerFor()/myEffect() de LosMo Pay.dc.html,
// generalizada: en el prototipo "yo" era siempre u1; acá `meId` es
// cualquier usuario logueado. El reparto es siempre en partes iguales
// entre los participantes de cada gasto.

import { isZeroMoney } from "./format";

export interface ExpenseForBalance {
  id: string;
  amount: number;
  payerId: string;
  participantIds: string[];
}

export interface PaymentForBalance {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

// Redondeada siempre para arriba: la plata real no se puede partir en
// centavos, así que si el reparto exacto da con coma (ej. $10.000 entre 3 =
// $3.333,33), cada parte queda en $3.334. La diferencia la termina ganando
// quien puso la plata (cobra de más en vez de quedar un peso corto), nunca al
// revés.
export function shareOf(expense: ExpenseForBalance): number {
  return Math.ceil(expense.amount / expense.participantIds.length);
}

/** Lo que se le propone cobrar a alguien por un gasto: su parte, o lo que falte si en total debe menos. */
export function suggestedCollect(share: number, owedInTotal: number): number {
  return Math.max(0, Math.min(share, owedInTotal));
}

/**
 * Antes cada parte se redondeaba al peso más cercano y ahora siempre para
 * arriba, así que quien ya había pagado $3.333 quedaba debiendo $1. Si entre
 * dos personas hubo pagos, una diferencia de hasta $1 por cada gasto que no
 * divide justo es redondeo, no deuda.
 */
function forgiveRounding(amount: number, unevenExpenses: number, hasPayments: boolean): number {
  return hasPayments && Math.abs(amount) <= unevenExpenses ? 0 : amount;
}

function splitsUnevenly(expense: ExpenseForBalance): boolean {
  return expense.amount % expense.participantIds.length !== 0;
}

export function myShareOf(expense: ExpenseForBalance, meId: string): number {
  return expense.participantIds.includes(meId) ? shareOf(expense) : 0;
}

/**
 * Cuánto cambia mi saldo por este gasto puntual:
 * positivo si lo pagué yo (me deben su parte los demás participantes),
 * negativo si participé pero lo pagó otra persona (le debo mi parte),
 * 0 si no participo.
 */
export function myEffect(expense: ExpenseForBalance, meId: string): number {
  const share = shareOf(expense);
  if (expense.payerId === meId) {
    const others = expense.participantIds.filter((id) => id !== meId).length;
    return others * share;
  }
  if (expense.participantIds.includes(meId)) {
    return -share;
  }
  return 0;
}

/**
 * Saldo neto de `meId` contra cada otra persona: positivo = te debe,
 * negativo = le debés. Gastos y pagos entre otras dos personas (sin `meId`)
 * no afectan este resultado.
 */
export function computeBalances(
  meId: string,
  expenses: ExpenseForBalance[],
  payments: PaymentForBalance[],
): Record<string, number> {
  const balance: Record<string, number> = {};
  const uneven: Record<string, number> = {};
  const paidWith = new Set<string>();

  for (const expense of expenses) {
    const share = shareOf(expense);
    const unevenStep = splitsUnevenly(expense) ? 1 : 0;
    if (expense.payerId === meId) {
      for (const participantId of expense.participantIds) {
        if (participantId === meId) continue;
        balance[participantId] = (balance[participantId] ?? 0) + share;
        uneven[participantId] = (uneven[participantId] ?? 0) + unevenStep;
      }
    } else if (expense.participantIds.includes(meId)) {
      balance[expense.payerId] = (balance[expense.payerId] ?? 0) - share;
      uneven[expense.payerId] = (uneven[expense.payerId] ?? 0) + unevenStep;
    }
  }

  for (const payment of payments) {
    if (payment.fromUserId === meId && payment.toUserId !== meId) {
      // Le pagué a alguien: mi deuda hacia esa persona baja (o mi crédito sube).
      balance[payment.toUserId] = (balance[payment.toUserId] ?? 0) + payment.amount;
      paidWith.add(payment.toUserId);
    } else if (payment.toUserId === meId && payment.fromUserId !== meId) {
      // Me pagó alguien: lo que me debía baja.
      balance[payment.fromUserId] = (balance[payment.fromUserId] ?? 0) - payment.amount;
      paidWith.add(payment.fromUserId);
    }
  }

  for (const otherId of paidWith) {
    balance[otherId] = forgiveRounding(balance[otherId], uneven[otherId] ?? 0, true);
  }

  return balance;
}

export function netTotal(balance: Record<string, number>): number {
  return Object.values(balance).reduce((sum, value) => sum + value, 0);
}

export interface LedgerRow {
  kind: "expense" | "payment";
  id: string;
  label: string;
  direction: string;
  amount: number; // firmado: positivo a mi favor
  date: string;
  recordedBy?: string | null; // solo para kind "payment": quién lo cargó
}

export interface ExpenseForLedger extends ExpenseForBalance {
  description: string;
  expenseDate: string;
  createdBy: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface PaymentForLedger extends PaymentForBalance {
  id: string;
  createdAt: string;
  recordedBy: string | null;
  /** Si es parte de un pago directo que saltea a alguien, qué pasó de verdad. */
  compensation: string | null;
}

/** Detalle del saldo entre `meId` y `otherId`: monto neto + movimientos que lo explican. */
export function ledgerBetween(
  meId: string,
  otherId: string,
  expenses: ExpenseForLedger[],
  payments: PaymentForLedger[],
): { amount: number; rows: LedgerRow[] } {
  if (meId === otherId) return { amount: 0, rows: [] };

  const rows: LedgerRow[] = [];
  let uneven = 0;

  for (const expense of expenses) {
    const share = shareOf(expense);
    const unevenStep = splitsUnevenly(expense) ? 1 : 0;
    if (expense.payerId === meId && expense.participantIds.includes(otherId)) {
      uneven += unevenStep;
      rows.push({
        kind: "expense",
        id: expense.id,
        label: expense.description,
        direction: "te debe su parte",
        amount: share,
        date: expense.expenseDate,
      });
    } else if (expense.payerId === otherId && expense.participantIds.includes(meId)) {
      uneven += unevenStep;
      rows.push({
        kind: "expense",
        id: expense.id,
        label: expense.description,
        direction: "le debés tu parte",
        amount: -share,
        date: expense.expenseDate,
      });
    }
  }

  for (const payment of payments) {
    if (payment.fromUserId === otherId && payment.toUserId === meId) {
      rows.push({
        kind: "payment",
        id: payment.id,
        label: payment.compensation ? "Compensación" : "Pago",
        direction: payment.compensation ?? "te pagó",
        amount: -payment.amount,
        date: payment.createdAt,
        recordedBy: payment.recordedBy,
      });
    } else if (payment.fromUserId === meId && payment.toUserId === otherId) {
      rows.push({
        kind: "payment",
        id: payment.id,
        label: payment.compensation ? "Compensación" : "Pago",
        direction: payment.compensation ?? "le pagaste",
        amount: payment.amount,
        date: payment.createdAt,
        recordedBy: payment.recordedBy,
      });
    }
  }

  rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const hasPayments = rows.some((row) => row.kind === "payment");
  return { amount: forgiveRounding(total, uneven, hasPayments), rows };
}

/** Saldo de `a` contra `b` (positivo: b le debe a a). */
export type BalanceLookup = (a: string, b: string) => number;

/** Recuerda lo ya calculado: las listas preguntan muchas veces por los mismos pares. */
export function balanceLookup(
  expenses: ExpenseForBalance[],
  payments: PaymentForBalance[],
): BalanceLookup {
  const cache = new Map<string, Record<string, number>>();
  return (a, b) => {
    let balances = cache.get(a);
    if (!balances) {
      balances = computeBalances(a, expenses, payments);
      cache.set(a, balances);
    }
    return balances[b] ?? 0;
  };
}

/**
 * Lo que a un participante le falta pagar de un gasto puntual. El reparto
 * nunca cambia al pagar, así que lo que sigue abierto sale del saldo total
 * con quien pagó, con la parte de este gasto como tope.
 */
export function shareLeft(
  expense: ExpenseForBalance,
  participantId: string,
  balance: BalanceLookup,
): number {
  if (participantId === expense.payerId) return 0;
  const owed = balance(expense.payerId, participantId);
  return isZeroMoney(owed) ? 0 : suggestedCollect(shareOf(expense), owed);
}

/**
 * Lo que a `meId` le falta resolver de un gasto puntual: positivo si le falta
 * cobrar, negativo si le falta pagar, 0 si está saldado o no participa.
 */
export function pendingAmount(
  meId: string,
  expense: ExpenseForBalance,
  balance: BalanceLookup,
): number {
  if (expense.payerId === meId) {
    return expense.participantIds.reduce((sum, id) => sum + shareLeft(expense, id, balance), 0);
  }
  if (!expense.participantIds.includes(meId)) return 0;
  const left = shareLeft(expense, meId, balance);
  return left === 0 ? 0 : -left;
}

/**
 * Los movimientos que explican el saldo de hoy: los que vinieron después de
 * la última vez que las dos personas quedaron a mano. `rows` viene del más
 * nuevo al más viejo, como lo devuelve `ledgerBetween`.
 */
export function openRows(rows: LedgerRow[]): LedgerRow[] {
  let pending = rows.reduce((sum, row) => sum + row.amount, 0);
  const open: LedgerRow[] = [];
  for (const row of rows) {
    if (isZeroMoney(pending)) break;
    open.push(row);
    pending -= row.amount;
  }
  return open;
}
