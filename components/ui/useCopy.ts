"use client";

import { useState } from "react";

export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard puede no estar disponible (http, permisos); no es crítico.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return { copied, copy };
}
