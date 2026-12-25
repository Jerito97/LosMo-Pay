const MAX_STRIPES = 6;

/**
 * El gasto como camiseta: una franja por participante, llena según lo que ya
 * puso. Con muchos participantes las franjas resumen el total pagado.
 */
export function Jersey({ paid }: { paid: number[] }) {
  const sorted = [...paid].sort((a, b) => b - a);
  const total = sorted.reduce((sum, p) => sum + p, 0);
  const stripes =
    sorted.length <= MAX_STRIPES
      ? sorted
      : Array.from({ length: MAX_STRIPES }, (_, i) =>
          Math.min(1, Math.max(0, (total / sorted.length) * MAX_STRIPES - i)),
        );
  const done = paid.filter((p) => p >= 1).length;

  return (
    <span
      role="img"
      aria-label={`Pagaron ${done} de ${paid.length}`}
      className="flex h-[52px] w-[46px] flex-none flex-col gap-0.5 overflow-hidden rounded-lg"
    >
      {stripes.map((fill, i) => (
        <span
          key={i}
          className="flex-1"
          style={{
            background: `linear-gradient(to right, var(--wine) ${fill * 100}%, var(--due) ${fill * 100}%)`,
          }}
        />
      ))}
    </span>
  );
}
