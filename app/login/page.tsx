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

function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const migrarHref = `/migrar-cuenta?next=${encodeURIComponent(next)}`;

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [alias, setAlias] = useState("");
  const [birthday, setBirthday] = useState("");
  const [password, setPassword] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkEmail() {
    const trimmed = email.trim();
    if (!trimmed) return;
    setChecking(true);
    try {
      const res = await fetch(`/api/auth/check-email?email=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      setIsNewUser(!data.exists);
    } catch {
      // Si falla el chequeo, dejamos que el submit decida.
    } finally {
      setChecking(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          ...(isNewUser
            ? { fullName: fullName.trim(), username: username.trim(), alias: alias.trim(), birthday }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Algo salió mal");
        if (data.error?.includes("nombre completo, apodo, alias y cumpleaños")) setIsNewUser(true);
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
      <label className="block">
        <span className="text-[15px] font-semibold">Tu mail</span>
        <input
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          onBlur={checkEmail}
          type="email"
          placeholder="nacho@mail.com"
          autoComplete="email"
          required
          className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
        />
      </label>

      {isNewUser && (
        <>
          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu nombre completo</span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ignacio Pérez"
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>
          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu apodo</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nacho"
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>
          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Alias para que te transfieran</span>
            <input
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="nacho.losmo"
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>
          <label className="mt-6 block">
            <span className="text-[15px] font-semibold">Tu cumpleaños</span>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              required
              className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
            />
          </label>
        </>
      )}

      <div className="mt-6 flex items-baseline justify-between">
        <span className="text-[15px] font-semibold">Contraseña</span>
        {!isNewUser && (
          <Link href="/forgot-password" className="text-[14px] font-semibold text-accent">
            ¿La olvidaste?
          </Link>
        )}
      </div>
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        placeholder="••••••••"
        autoComplete={isNewUser ? "new-password" : "current-password"}
        required
        minLength={8}
        className="mt-2.5 block w-full rounded-xl border border-line bg-card p-3.5 text-[16px] font-medium text-ink outline-none"
      />

      {error && (
        <div className="mt-4 text-[15px] font-medium text-owed">
          {error}
          {error.includes("usuario y PIN") && (
            <>
              {" "}
              <Link href={migrarHref} className="underline">
                Migrar mi cuenta vieja
              </Link>
            </>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || checking || password.length < 8}
        className="mt-6 w-full cursor-pointer rounded-full bg-wine px-4 py-[17px] text-[17px] font-semibold text-onwine disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Entrando…" : "Entrar"}
      </button>

      {isNewUser && (
        <p className="mt-4 text-center text-[14px] text-muted">
          No encontramos ese mail en el grupo: vamos a crear tu cuenta.
        </p>
      )}

      <Link href={migrarHref} className="mt-5 block text-center text-[14px] font-semibold text-accent">
        ¿Tenés una cuenta vieja con usuario y PIN?
      </Link>
    </form>
  );
}

export default function LoginPage() {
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
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
