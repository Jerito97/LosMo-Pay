"use client";

import { Button } from "@/components/ui/Button";

export function LogoutButton() {
  function handleClick() {
    fetch("/api/auth/logout", { method: "POST" }).finally(() => {
      // Carga completa: no queda en memoria nada de esta cuenta.
      window.location.assign("/login");
    });
  }

  return (
    <div className="mt-6.5">
      <Button variant="secondary" onClick={handleClick}>
        Salir de la sesión
      </Button>
    </div>
  );
}
