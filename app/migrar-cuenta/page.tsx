"use client";

import { Hoops } from "@/components/ui/Hoops";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

/** Evita open-redirect: solo rutas relativas propias, nunca otro origen. */
function safeNext(next: string | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/inicio";
}

function MigrarCuentaForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/migrate-legacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), pin, email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Algo salió mal");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("No pudimos conectarnos. Probá de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-[26px] py-[22px]">
          <h1 className="headline text-[36px] leading-[0.92]">
            Migrar mi cuenta vieja
          </h1>
          <p className="mt-1.5 text-[15px] text-muted">
            Probá que sos vos con tu usuario y PIN de antes, y dejamos tu cuenta con mail y
            contraseña de ahora en más.
          </p>

          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu usuario viejo</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nacho"
              autoComplete="username"
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>

          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu PIN viejo</span>
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              type="password"
              placeholder="••••••"
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[24px] font-semibold tracking-[0.34em] text-ink outline-none"
            />
          </label>

          <div className="mt-6 h-px bg-line" />

          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu mail nuevo</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="nacho@mail.com"
              autoComplete="email"
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>

          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu contraseña nueva</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              required
              minLength={8}
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>

          {error && <div className="mt-4 text-[15px] font-medium text-owed">{error}</div>}

          <button
            type="submit"
            disabled={submitting || pin.length < 4 || password.length < 8}
            className="mt-6 w-full cursor-pointer rounded-full bg-wine px-4 py-[17px] text-[17px] font-semibold text-onwine disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Migrando…" : "Migrar mi cuenta"}
          </button>

          <Link
            href="/login"
            className="mt-5 block text-center text-[14px] font-semibold text-accent"
          >
            Volver a entrar
          </Link>
    </form>
  );
}

export default function MigrarCuentaPage() {
  return (
    <div className="flex min-h-dvh justify-center bg-desk">
      <div className="flex min-h-dvh w-full max-w-[430px] flex-col bg-paper text-ink">
        <div className="flex-none bg-hero px-[26px] pt-[calc(28px+env(safe-area-inset-top))] pb-[26px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-losmo-pay.png"
            alt="LosMo Pay"
            width={88}
            height={88}
            className="block rounded-2xl"
          />
        </div>
        <Hoops />
        <Suspense fallback={null}>
          <MigrarCuentaForm />
        </Suspense>
      </div>
    </div>
  );
}
