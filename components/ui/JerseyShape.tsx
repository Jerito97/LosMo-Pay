import { useId, type ReactNode } from "react";

const BODY =
  "M17 4 L7 8.2 Q5.4 8.9 4.7 10.4 L1.2 18.6 Q.7 19.9 2 20.5 L9 23.4 Q10.2 23.8 10.8 22.7 L12 20.5 V42.5 Q12 44.5 14 44.5 H34 Q36 44.5 36 42.5 V20.5 L37.2 22.7 Q37.8 23.8 39 23.4 L46 20.5 Q47.3 19.9 46.8 18.6 L43.3 10.4 Q42.6 8.9 41 8.2 L31 4 Q24 11 17 4 Z";

/** Silueta de camiseta que recorta lo que le pongas adentro (en 48 x 48). */
export function JerseyShape({
  size,
  collar,
  label,
  children,
}: {
  size: number;
  collar: string;
  label?: string;
  children: ReactNode;
}) {
  const clip = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="flex-none"
    >
      <clipPath id={clip}>
        <path d={BODY} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {children}
        {/* Costuras de las mangas */}
        <path d="M12 21V10.5M36 21V10.5" stroke="#000" strokeOpacity=".16" strokeWidth=".9" />
      </g>
      <path
        d="M17 4 Q24 11 31 4"
        fill="none"
        stroke={collar}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
