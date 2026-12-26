import assert from "node:assert/strict";
import { test } from "node:test";
import { fitSize, textWidth } from "./fit";

test("los nombres comunes van al tamaño máximo y los largos no se parten", () => {
  assert.equal(fitSize("Nacho", 200, 40), 40);
  const long = "Bartolomé de la Santísima Trinidad 22";
  const size = fitSize(long, 180, 40);
  assert.ok(size < 40);
  for (const word of long.split(" ")) assert.ok(textWidth(word) * size <= 180, word);
  assert.equal(fitSize("Superlargosinespaciosparaprobar", 100, 40), 20);
});
