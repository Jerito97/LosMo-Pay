const PREFIX = "compensacion:";

/** El id agrupa los pagos que se registran (y se deshacen) juntos. */
export function writeCompensation(id: string, summary: string): string {
  return `${PREFIX}${id}:${summary}`;
}

export function readCompensation(note: string | null): string | null {
  if (!note?.startsWith(PREFIX)) return null;
  return note.slice(note.indexOf(":", PREFIX.length) + 1);
}
