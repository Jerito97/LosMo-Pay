import type { ReactNode } from "react";

function icon(path: ReactNode, strokeWidth = 2.4) {
  return function Icon({ size = 22 }: { size?: number }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="flex-none"
      >
        {path}
      </svg>
    );
  };
}

export const ArrowRight = icon(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ChevronLeft = icon(<path d="M15 5l-7 7 7 7" />);
export const Close = icon(<path d="M6 6l12 12M18 6L6 18" />);
export const Plus = icon(<path d="M12 5v14M5 12h14" />, 3);
export const Search = icon(<path d="M20 20l-3.8-3.8M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14" />, 2.2);
export const Share = icon(
  <path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7" />,
);
