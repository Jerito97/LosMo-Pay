"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const FRESH_MS = 10_000;

/**
 * Las pestañas se abren con lo que ya está cargado. Si eso tiene más de unos
 * segundos, acá se piden los datos de nuevo sin frenar la pantalla. También
 * al volver a la app después de dejarla en segundo plano.
 */
export function FreshData() {
  const router = useRouter();
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  const loadedAt = useRef(0);

  // Las animaciones de entrada son para cuando se abre la app, no para cada
  // cambio de pantalla (ver `data-visto` en globals.css).
  useLayoutEffect(() => {
    if (pathname !== firstPath.current) document.documentElement.dataset.visto = "";
  }, [pathname]);

  useEffect(() => {
    if (loadedAt.current === 0) loadedAt.current = Date.now();

    function refreshIfOld() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - loadedAt.current < FRESH_MS) return;
      loadedAt.current = Date.now();
      router.refresh();
    }

    refreshIfOld();
    document.addEventListener("visibilitychange", refreshIfOld);
    return () => document.removeEventListener("visibilitychange", refreshIfOld);
  }, [pathname, router]);

  return null;
}
