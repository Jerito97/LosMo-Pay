/**
 * Montos escritos a la argentina: el punto siempre separa miles y la coma
 * decimales. Leer el punto como decimal convertía "15.000" en 15 pesos.
 */
export function formatAmountInput(raw: string): string {
  const [whole, ...decimals] = raw.replace(/[^\d,]/g, "").split(",");
  const digits = whole.replace(/^0+(?=\d)/, "");
  const grouped = digits.replace(/\B(?=(\d{3})+$)/g, ".");
  return decimals.length ? `${grouped || "0"},${decimals.join("").slice(0, 2)}` : grouped;
}

/** Pesos enteros: los centavos se redondean. */
export function parseAmountInput(raw: string): number {
  const [whole, decimals = ""] = formatAmountInput(raw).split(",");
  return Math.round(Number(`${whole.replace(/\./g, "") || "0"}.${decimals || "0"}`));
}
