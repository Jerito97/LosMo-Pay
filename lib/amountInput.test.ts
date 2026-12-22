import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAmountInput, parseAmountInput } from "./amountInput";

test("lee los montos como se escriben en Argentina", () => {
  const cases: Array<[string, number]> = [
    ["15000", 15000],
    ["15.000", 15000],
    ["$12.150", 12150],
    ["1.500.000", 1500000],
    ["15.000,50", 15001],
    ["15000,4", 15000],
    ["", 0],
    ["abc", 0],
  ];
  for (const [typed, expected] of cases) assert.equal(parseAmountInput(typed), expected, typed);
});

test("escribir o borrar tecla por tecla no cambia el monto", () => {
  let value = "";
  for (const key of "1500000") value = formatAmountInput(value + key);
  assert.equal(value, "1.500.000");
  for (const expected of ["150.000", "15.000", "1.500", "150"]) {
    value = formatAmountInput(value.slice(0, -1));
    assert.equal(value, expected);
  }
  value = "";
  for (const key of "15000,50") value = formatAmountInput(value + key);
  assert.equal(value, "15.000,50");
});
