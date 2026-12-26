/** Cada persona tiene su camiseta: siempre la misma, sale de su id. */
export type JerseyPattern =
  | "hoops"
  | "wide-hoop"
  | "halves"
  | "quarters"
  | "sash"
  | "pinstripes"
  | "chevron"
  | "yoke";

export interface JerseyDesign {
  pattern: JerseyPattern;
  base: string;
  accent: string;
  collar: string;
}

const PATTERNS: JerseyPattern[] = [
  "hoops",
  "sash",
  "halves",
  "chevron",
  "wide-hoop",
  "quarters",
  "pinstripes",
  "yoke",
];

const COLORS = [
  { base: "#7d1029", accent: "#f8d8de", collar: "#ffffff" },
  { base: "#efb3bf", accent: "#570115", collar: "#570115" },
  { base: "#b23853", accent: "#ffffff", collar: "#3d000e" },
  { base: "#f8d8de", accent: "#b23853", collar: "#7d1029" },
  { base: "#d4627a", accent: "#570115", collar: "#ffffff" },
];

export function jerseyFor(userId: string): JerseyDesign {
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    hash = Math.imul(hash ^ userId.charCodeAt(i), 16777619) >>> 0;
  }
  hash = (hash ^ (hash >>> 15)) >>> 0;
  const pattern = PATTERNS[hash % PATTERNS.length];
  return { pattern, ...COLORS[(hash >>> 8) % COLORS.length] };
}
