import { JerseyShape } from "@/components/ui/JerseyShape";

const MAX_STRIPES = 6;
const TOP = 3;
const HEIGHT = 42;

/**
 * El gasto como camiseta: una franja por participante, llena según lo que ya
 * puso. Con muchos participantes las franjas resumen el total pagado.
 */
export function Jersey({ paid, size = 56 }: { paid: number[]; size?: number }) {
  const sorted = [...paid].sort((a, b) => b - a);
  const total = sorted.reduce((sum, p) => sum + p, 0);
  const stripes =
    sorted.length <= MAX_STRIPES
      ? sorted
      : Array.from({ length: MAX_STRIPES }, (_, i) =>
          Math.min(1, Math.max(0, (total / sorted.length) * MAX_STRIPES - i)),
        );
  const done = paid.filter((p) => p >= 1).length;
  const step = HEIGHT / stripes.length;

  return (
    <JerseyShape
      size={size}
      collar="var(--jersey-collar)"
      label={`Pagaron ${done} de ${paid.length}`}
    >
      <path d="M0 0h48v48H0z" fill="var(--jersey-empty)" />
      {stripes.map((fill, i) => (
        <rect
          key={i}
          x="0"
          y={i === 0 ? 0 : TOP + i * step}
          width={48 * fill}
          height={i === 0 ? TOP + step : step}
          fill="var(--jersey-full)"
        />
      ))}
      {stripes.slice(1).map((_, i) => (
        <rect key={i} x="0" y={TOP + (i + 1) * step - 0.6} width="48" height="1.2" fill="var(--paper)" />
      ))}
    </JerseyShape>
  );
}
