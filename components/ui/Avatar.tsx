import { JerseyShape } from "@/components/ui/JerseyShape";
import { jerseyFor, type JerseyPattern } from "@/lib/jersey";

const PATTERNS: Record<JerseyPattern, React.ReactNode> = {
  hoops: <path d="M0 14h48v6H0zM0 26h48v6H0zM0 38h48v7H0z" />,
  "wide-hoop": <path d="M0 21h48v12H0z" />,
  halves: <path d="M24 0h24v48H24z" />,
  quarters: <path d="M24 0h24v24H24zM0 24h24v24H0z" />,
  sash: <path d="M4 4h10l32 38v8H34z" />,
  pinstripes: <path d="M5 0h2v48H5zM12.5 0h2v48h-2zM20 0h2v48h-2zM26 0h2v48h-2zM33.5 0h2v48h-2zM41 0h2v48h-2z" />,
  chevron: <path d="M0 11l24 14 24-14v9L24 34 0 20z" />,
  yoke: <path d="M0 0h48v18H0zM0 39h48v2.5H0z" />,
};

/** La camiseta de una persona. Con `number`, vista de atrás con dorsal. */
export function Avatar({
  userId,
  size = 40,
  number,
}: {
  userId: string;
  size?: number;
  number?: number;
}) {
  const { pattern, base, accent, collar } = jerseyFor(userId);
  return (
    <JerseyShape size={size} collar={collar}>
      <path d="M0 0h48v48H0z" fill={base} />
      <g fill={accent}>{PATTERNS[pattern]}</g>
      {number !== undefined && (
        <text
          x="24"
          y="35.5"
          textAnchor="middle"
          fontSize="23"
          fontWeight="900"
          fill="#fff"
          stroke="#2a0009"
          strokeWidth="4"
          strokeLinejoin="round"
          paintOrder="stroke"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {number}
        </text>
      )}
    </JerseyShape>
  );
}
