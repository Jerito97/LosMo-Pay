"use client";

import Link from "next/link";
import { useState } from "react";

/** Fila de una lista: apenas se apoya el dedo ya va pidiendo el detalle. */
export function RowLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [pressed, setPressed] = useState(false);

  return (
    <Link
      href={href}
      prefetch={pressed ? true : null}
      onPointerDown={() => setPressed(true)}
      transitionTypes={["nav-forward"]}
      className="flex items-center gap-3.5 px-5 py-3.5 active:bg-line/40"
    >
      {children}
    </Link>
  );
}
