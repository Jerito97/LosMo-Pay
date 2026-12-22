import {
  computeBalances,
  type ExpenseForBalance,
  type PaymentForBalance,
} from "./balances";

export interface Leg {
  from: string;
  to: string;
  amount: number;
}

/**
 * Un paso del plan. La plata va directo de `from` a `to`, y `legs` son las
 * deudas existentes que eso cancela, como si hubiera pasado de mano en mano.
 * Sin `from`/`to` es una vuelta (A le debe a B, B a C y C a A): se cancela
 * sin que nadie transfiera.
 */
export interface Step {
  from: string | null;
  to: string | null;
  amount: number;
  legs: Leg[];
}

export interface Plan {
  steps: Step[];
  transfers: number;
  debts: number;
}

const MAX_OPTIONS = 8;

type Debts = Map<string, Map<string, number>>;

function addDebt(debts: Debts, from: string, to: string, amount: number) {
  const row = debts.get(from) ?? new Map<string, number>();
  const next = (row.get(to) ?? 0) + amount;
  if (next > 0) row.set(to, next);
  else row.delete(to);
  if (row.size) debts.set(from, row);
  else debts.delete(from);
}

function toLegs(debts: Debts): Leg[] {
  return [...debts].flatMap(([from, row]) => [...row].map(([to, amount]) => ({ from, to, amount })));
}

/** Lo máximo que puede ir de `source` a `target` sin pasarse de ninguna deuda (Edmonds-Karp). */
function route(debts: Debts, source: string, target: string, limit: number): Step {
  const residual: Debts = new Map([...debts].map(([from, row]) => [from, new Map(row)]));
  let amount = 0;

  while (amount < limit) {
    const cameFrom = new Map<string, string>([[source, source]]);
    const queue = [source];
    for (let i = 0; i < queue.length && !cameFrom.has(target); i++) {
      for (const next of residual.get(queue[i])?.keys() ?? []) {
        if (cameFrom.has(next)) continue;
        cameFrom.set(next, queue[i]);
        queue.push(next);
      }
    }
    if (!cameFrom.has(target)) break;

    let push = limit - amount;
    for (let node = target; node !== source; node = cameFrom.get(node)!) {
      push = Math.min(push, residual.get(cameFrom.get(node)!)!.get(node)!);
    }
    for (let node = target; node !== source; node = cameFrom.get(node)!) {
      addDebt(residual, cameFrom.get(node)!, node, -push);
      addDebt(residual, node, cameFrom.get(node)!, push);
    }
    amount += push;
  }

  const legs = toLegs(debts)
    .map((leg) => ({ ...leg, amount: leg.amount - (residual.get(leg.from)?.get(leg.to) ?? 0) }))
    .filter((leg) => leg.amount > 0);
  return { from: source, to: target, amount, legs };
}

function findLoop(debts: Debts): Step {
  const path: string[] = [];
  let node = [...debts.keys()][0];
  while (!path.includes(node)) {
    path.push(node);
    node = [...debts.get(node)!.keys()][0];
  }
  const loop = path.slice(path.indexOf(node));
  const pairs = loop.map((from, i) => ({ from, to: loop[(i + 1) % loop.length] }));
  const amount = Math.min(...pairs.map(({ from, to }) => debts.get(from)!.get(to)!));
  return { from: null, to: null, amount, legs: pairs.map((pair) => ({ ...pair, amount })) };
}

/**
 * Cómo dejar a todos a mano con menos transferencias. Solo usa deudas que ya
 * existen: nadie termina debiendo a alguien nuevo ni más de lo que debía.
 */
export function simplifyDebts(
  userIds: string[],
  expenses: ExpenseForBalance[],
  payments: PaymentForBalance[],
): Plan {
  const debts: Debts = new Map();
  for (const debtor of [...userIds].sort()) {
    const balance = computeBalances(debtor, expenses, payments);
    for (const creditor of Object.keys(balance).sort()) {
      const owed = Math.round(-balance[creditor]);
      if (owed > 0) addDebt(debts, debtor, creditor, owed);
    }
  }

  const debtCount = toLegs(debts).length;
  const steps: Step[] = [];

  while (debts.size) {
    const net = new Map<string, number>();
    for (const { from, to, amount } of toLegs(debts)) {
      net.set(from, (net.get(from) ?? 0) + amount);
      net.set(to, (net.get(to) ?? 0) - amount);
    }
    const debtors = [...net].filter(([, amount]) => amount > 0);
    const creditors = [...net].filter(([, amount]) => amount < 0);

    // Primero lo que deja a dos personas a mano de una, después quienes ya se
    // deben entre sí, después lo más grande. El id desempata para que el plan
    // salga siempre igual.
    const pairs = debtors
      .flatMap(([from, owes]) =>
        creditors.map(([to, owed]) => ({
          from,
          to,
          limit: Math.min(owes, -owed),
          rank: Number(owes === -owed) * 2 + Number(debts.get(from)?.has(to) ?? false),
        })),
      )
      .sort(
        (a, b) =>
          b.rank - a.rank ||
          b.limit - a.limit ||
          (a.from + a.to < b.from + b.to ? -1 : 1),
      );

    // Entre las primeras que cierran del todo, la que gasta menos deudas
    // intermedias: deja más caminos libres para los pasos que siguen.
    const complete: Step[] = [];
    let partial: Step | null = null;
    for (const { from, to, limit } of pairs) {
      const step = route(debts, from, to, limit);
      if (step.amount === limit) complete.push(step);
      else if (step.amount > (partial?.amount ?? 0)) partial = step;
      if (complete.length === MAX_OPTIONS) break;
    }
    const best = complete.sort((a, b) => a.legs.length - b.legs.length)[0] ?? partial;

    const step = best ?? findLoop(debts);
    for (const leg of step.legs) addDebt(debts, leg.from, leg.to, -leg.amount);
    steps.push(step);
  }

  return { steps, transfers: steps.filter((s) => s.from).length, debts: debtCount };
}

export function stepKey(step: Step): string {
  return step.legs
    .map((leg) => `${leg.from}>${leg.to}:${leg.amount}`)
    .sort()
    .join("|");
}

export function peopleIn(step: Step): string[] {
  return [...new Set(step.legs.flatMap((leg) => [leg.from, leg.to]))];
}
