import { charWidth, textWidth } from "@/lib/fit";
import { money } from "@/lib/format";

/**
 * Monto gigante que ocupa el ancho de la pantalla y cuyos dígitos giran como
 * un tablero, al entrar y cada vez que cambia. Es solo CSS: si el teléfono no
 * lo soporta, el número aparece quieto y correcto.
 */
export function RollingMoney({ amount }: { amount: number }) {
  const label = money(amount);
  const chars = [...label];
  const em = textWidth(label);

  return (
    <span
      className="block"
      style={{ fontSize: `min(132px, calc((min(100vw, 430px) - 44px) / ${em.toFixed(2)}))` }}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden className="-my-[0.06em] flex leading-none">
        {chars.map((c, i) => {
          // Contando desde la derecha, el dígito de las unidades es siempre el
          // mismo elemento aunque el monto gane o pierda cifras.
          const key = chars.length - i;
          if (!/\d/.test(c)) return <span key={`s${key}`}>{c}</span>;
          return (
            <span key={key} className="roll" style={{ width: `${charWidth(c)}em` }}>
              <span
                className="roll-strip"
                style={{ translate: `0 -${Number(c) * 10}%`, transitionDelay: `${i * 45}ms` }}
              >
                {"0123456789".split("").map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
