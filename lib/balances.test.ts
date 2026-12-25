import assert from "node:assert/strict";
import { test } from "node:test";
import {
  balanceLookup,
  computeBalances,
  ledgerBetween,
  netTotal,
  openRows,
  pendingAmount,
  shareLeft,
  suggestedCollect,
  type ExpenseForLedger,
  type PaymentForLedger,
} from "./balances";

let nextId = 0;
function expense(amount: number, payerId: string, participantIds: string[]): ExpenseForLedger {
  return {
    id: `e${nextId++}`,
    amount,
    payerId,
    participantIds,
    description: "gasto",
    expenseDate: "2026-11-17",
    createdBy: payerId,
    updatedBy: null,
    updatedAt: null,
  };
}
function payment(fromUserId: string, toUserId: string, amount: number): PaymentForLedger {
  return {
    id: `p${nextId++}`,
    fromUserId,
    toUserId,
    amount,
    createdAt: "2026-11-18T00:00:00.000Z",
    recordedBy: fromUserId,
    compensation: null,
  };
}

test("las deudas cruzadas y los pagos parciales se netean", () => {
  const expenses = [
    expense(12000, "ana", ["ana", "beto", "camila"]),
    expense(10000, "beto", ["beto", "camila", "diego"]),
    expense(9000, "camila", ["camila", "ana"]),
    expense(21000, "diego", ["ana", "beto", "camila", "diego"]),
  ];
  const payments = [payment("camila", "beto", 1000)];
  const net = (id: string) => netTotal(computeBalances(id, expenses, payments));
  assert.deepEqual(["ana", "beto", "camila", "diego"].map(net), [-1750, -3582, -7084, 12416]);
});

test("quien pagó con el redondeo viejo no queda debiendo $1", () => {
  const link = expense(10000, "jimbo", ["jimbo", "tomas", "monti"]);
  const payments = [payment("tomas", "jimbo", 3333), payment("monti", "jimbo", 3334)];
  assert.equal(ledgerBetween("jimbo", "tomas", [link], payments).amount, 0);
  assert.equal(pendingAmount("jimbo", link, balanceLookup([link], payments)), 0);
  assert.equal(pendingAmount("tomas", link, balanceLookup([link], payments)), 0);
});

test("solo se perdona el redondeo, no una deuda real", () => {
  const uneven = expense(10000, "ana", ["ana", "beto", "camila"]);
  assert.equal(ledgerBetween("ana", "beto", [uneven], [payment("beto", "ana", 3332)]).amount, 2);
  const exact = expense(9000, "ana", ["ana", "beto"]);
  assert.equal(ledgerBetween("ana", "beto", [exact], [payment("beto", "ana", 4499)]).amount, 1);
  const tiny = expense(1, "ana", ["ana", "beto"]);
  assert.equal(ledgerBetween("ana", "beto", [tiny], []).amount, 1);
});

test("cobrar nunca propone más de lo que falta", () => {
  assert.equal(suggestedCollect(3334, 2334), 2334);
  assert.equal(suggestedCollect(3334, 50000), 3334);
  assert.equal(suggestedCollect(3334, -100), 0);
});

test("un gasto queda pendiente solo por lo que falta", () => {
  const link = expense(10000, "jimbo", ["jimbo", "tomas", "monti"]);
  const pago = expense(30000, "monti", ["jimbo", "monti"]);
  const all = [link, pago];
  const pending = (me: string, e: ExpenseForLedger, payments: PaymentForLedger[] = []) =>
    pendingAmount(me, e, balanceLookup(all, payments));

  assert.equal(pending("jimbo", link), 3334, "a monti no hay que cobrarle: en total se le debe");
  assert.equal(pending("monti", link), 0);
  assert.equal(pending("jimbo", pago), -11666);
  assert.equal(pending("monti", pago), 11666);
  assert.equal(pending("tomas", pago), 0);
  assert.equal(pending("jimbo", link, [payment("tomas", "jimbo", 1000)]), 2334);
  assert.equal(pending("jimbo", pago, [payment("jimbo", "monti", 11666)]), 0);
});

test("en cualquier grupo la plata cierra y las dos puntas ven lo mismo", () => {
  let seed = 7;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };
  const people = ["a", "b", "c", "d", "e", "f"];
  for (let round = 0; round < 300; round++) {
    const expenses = Array.from({ length: 1 + random(8) }, () => {
      const participants = people.filter(() => random(2) === 0);
      return expense(1 + random(100000), people[random(6)], participants.length ? participants : ["a"]);
    });
    const payments = Array.from({ length: random(8) }, () => {
      const from = random(6);
      return payment(people[from], people[(from + 1 + random(5)) % 6], 1 + random(40000));
    });
    const balances = new Map(people.map((p) => [p, computeBalances(p, expenses, payments)]));
    assert.equal([...balances.values()].reduce((sum, b) => sum + netTotal(b), 0), 0);
    for (const x of people) {
      for (const y of people) {
        const amount = ledgerBetween(x, y, expenses, payments).amount;
        assert.equal(amount + ledgerBetween(y, x, expenses, payments).amount, 0);
        assert.equal(amount - (balances.get(x)?.[y] ?? 0), 0);
        const { rows } = ledgerBetween(x, y, expenses, payments);
        if (amount !== 0) {
          assert.equal(openRows(rows).reduce((sum, row) => sum + row.amount, 0), amount);
        }
      }
    }
  }
});

test("lo que falta de cada parte baja con los pagos y nunca pasa del total adeudado", () => {
  const pelotas = expense(37200, "jimbo", ["jimbo", "fede", "lucho"]);
  const left = (id: string, payments: PaymentForLedger[]) =>
    shareLeft(pelotas, id, balanceLookup([pelotas], payments));
  assert.equal(left("jimbo", []), 0);
  assert.equal(left("fede", []), 12400);
  assert.equal(left("lucho", [payment("lucho", "jimbo", 8200)]), 4200);
  assert.equal(left("lucho", [payment("lucho", "jimbo", 12400)]), 0);
  assert.equal(left("lucho", [payment("lucho", "jimbo", 20000)]), 0);
});

test("el detalle del saldo arranca desde la última vez que quedaron a mano", () => {
  const at = (date: string, amount: number) => ({
    ...expense(amount * 2, "nacho", ["nacho", "jimbo"]),
    expenseDate: date,
  });
  const expenses = [at("2026-10-01", 5000), at("2026-12-10", 3000), at("2026-12-12", 15500)];
  const payments = [
    { ...payment("jimbo", "nacho", 5000), createdAt: "2026-10-05T12:00:00.000Z" },
    { ...payment("jimbo", "nacho", 1000), createdAt: "2026-12-11T12:00:00.000Z" },
  ];
  const { amount, rows } = ledgerBetween("jimbo", "nacho", expenses, payments);
  assert.equal(amount, -17500);
  assert.deepEqual(openRows(rows).map((row) => row.amount), [-15500, 1000, -3000]);
});
