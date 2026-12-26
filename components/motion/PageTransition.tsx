import { ViewTransition } from "react";

const MOTION = { "nav-forward": "nav-forward", "nav-back": "nav-back" };

/** `still`: entre pestañas el cambio es inmediato, sin fundido. */
export function PageTransition({
  still = false,
  children,
}: {
  still?: boolean;
  children: React.ReactNode;
}) {
  const motion = { ...MOTION, default: still ? "none" : "page-fade" };
  return (
    <ViewTransition enter={motion} exit={motion} default="none">
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
