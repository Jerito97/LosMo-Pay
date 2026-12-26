// Ancho de cada signo en la letra de los titulares (Big Shoulders 900), en em.
const WIDTH: Record<string, number> = {
  "1": 0.29,
  ".": 0.25,
  " ": 0.22,
  i: 0.25,
  l: 0.25,
  j: 0.26,
  t: 0.37,
  r: 0.37,
};

export function charWidth(char: string): number {
  return WIDTH[char] ?? (/[mwMW]/.test(char) ? 0.84 : 0.53);
}

export function textWidth(text: string): number {
  return [...text].reduce((sum, char) => sum + charWidth(char), 0);
}

/**
 * Tamaño de titular con el que ninguna palabra se parte dentro de `width`
 * píxeles y el texto no pasa de tres renglones.
 */
export function fitSize(text: string, width: number, max: number, min = 20): number {
  const longest = Math.max(...text.split(/\s+/).map(textWidth), 0.1);
  const size = Math.min(max, width / longest, (width * 2.6) / Math.max(textWidth(text), 0.1));
  return Math.max(min, Math.floor(size));
}
