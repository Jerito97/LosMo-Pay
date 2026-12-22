import assert from "node:assert/strict";
import { test } from "node:test";
import { computeBalances, netTotal, type ExpenseForBalance, type PaymentForBalance } from "./balances";
import { simplifyDebts, type Step } from "./simplify";

let nextId = 0;
/** `debtor` le debe `amount` a `creditor`. */
function owes(debtor: string, creditor: string, amount: number): ExpenseForBalance {
  return { id: `e${nextId++}`, amount, payerId: creditor, participantIds: [debtor] };
}
const asPayments = (step: Step): PaymentForBalance[] =>
  step.legs.map((leg) => ({ fromUserId: leg.from, toUserId: leg.to, amount: leg.amount }));

test("si le debés a alguien que le debe a otro, pagás directo", () => {
  const plan = simplifyDebts(["j", "m", "t"], [owes("j", "m", 10000), owes("m", "t", 10000)], []);
  assert.equal(plan.debts, 2);
  assert.equal(plan.transfers, 1);
  assert.deepEqual([plan.steps[0].from, plan.steps[0].to, plan.steps[0].amount], ["j", "t", 10000]);
});

test("una vuelta de deudas se cancela sin transferir", () => {
  const plan = simplifyDebts(
    ["a", "b", "c"],
    [owes("a", "b", 5000), owes("b", "c", 5000), owes("c", "a", 5000)],
    [],
  );
  assert.equal(plan.transfers, 0);
  assert.equal(plan.steps.length, 1);
});

test("en grupos al azar todos quedan a mano, sin deudas nuevas ni más transferencias", () => {
  let seed = 11;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };
  const people = ["a", "b", "c", "d", "e", "f", "g"];

  for (let round = 0; round < 300; round++) {
    const expenses = Array.from({ length: 1 + random(12) }, () => {
      const participantIds = people.filter(() => random(2) === 0);
      return {
        id: `r${nextId++}`,
        amount: 1 + random(100000),
        payerId: people[random(7)],
        participantIds: participantIds.length ? participantIds : ["a"],
      };
    });
    const plan = simplifyDebts(people, expenses, []);
    assert.ok(plan.transfers <= plan.debts);

    const before = new Map(people.map((p) => [p, computeBalances(p, expenses, [])]));
    const moved = new Map(people.map((p) => [p, 0]));
    const cancelled = new Map<string, number>();
    for (const step of plan.steps) {
      if (step.from && step.to) {
        moved.set(step.from, moved.get(step.from)! + step.amount);
        moved.set(step.to, moved.get(step.to)! - step.amount);
      }
      for (const leg of step.legs) {
        const key = `${leg.from}>${leg.to}`;
        cancelled.set(key, (cancelled.get(key) ?? 0) + leg.amount);
        assert.ok(cancelled.get(key)! <= -before.get(leg.from)![leg.to], "cancela más de lo que se debía");
      }
    }
    // La plata que se mueve de verdad es exactamente el saldo de cada uno.
    for (const p of people) assert.equal(moved.get(p)! + netTotal(before.get(p)!), 0);

    const payments = plan.steps.flatMap(asPayments);
    for (const p of people) {
      for (const amount of Object.values(computeBalances(p, expenses, payments))) assert.equal(amount + 0, 0);
    }
  }
});
