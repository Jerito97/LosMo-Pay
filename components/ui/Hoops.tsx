import type { CSSProperties } from "react";

/** Las franjas de la camiseta, como remate de las pantallas de entrada. */
export function Hoops() {
  return (
    <div aria-hidden className="flex-none">
      {["bg-wine h-7", "bg-rose h-5", "bg-due h-3.5", "bg-due2 h-2"].map((band, i) => (
        <div key={band} className={`knit paint ${band}`} style={{ "--i": i * 1.5 } as CSSProperties} />
      ))}
    </div>
  );
}
