import { notFound } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth/session";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { ledgerBetween } from "@/lib/balances";
import { daysUntilNextBirthday } from "@/lib/dates";
import { formatBirthdayFull, money } from "@/lib/format";
import { BackLink } from "@/components/ui/BackLink";
import { AliasCopyCard } from "@/components/personas/AliasCopyCard";
import { PersonaCta } from "@/components/personas/PersonaCta";
import { DeletePaymentButton } from "@/components/personas/DeletePaymentButton";
import { DeletePersonButton } from "@/components/personas/DeletePersonButton";
import { EditProfileButton } from "@/components/personas/EditProfileButton";
import { ToggleAdminButton } from "@/components/personas/ToggleAdminButton";
import { ResetPasswordButton } from "@/components/personas/ResetPasswordButton";

export default async function PersonaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const me = await requireCurrentUser();
  const [users, expenses, payments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);

  const person = users.find((u) => u.id === id);
  if (!person) notFound();

  const { amount, rows } = ledgerBetween(me.id, person.id, expenses, payments);
  const color = amount > 0 ? "var(--owed)" : amount < 0 ? "var(--owe)" : "var(--muted)";
  const days = daysUntilNextBirthday(person.birthday);

  return (
    <div className="px-5 pb-8">
      <div className="page-top">
        <BackLink href="/personas">Grupo</BackLink>
      </div>

      <div className="-mx-5 mt-3 bg-wine px-5 py-5.5 text-onwine">
        <h1 className="headline text-[38px] leading-[1.05] break-words">{person.username}</h1>
        {person.fullName && <p className="mt-1 text-[17px]">{person.fullName}</p>}
        <p className="mt-1 text-[16px] text-onwine2">
          Cumple el {formatBirthdayFull(person.birthday)},{" "}
          {days === 0 ? "¡hoy!" : days === 1 ? "mañana" : `en ${days} días`}
        </p>
      </div>

      <div className="mt-5 px-1 text-[14px] font-medium text-accent">
        {person.id === me.id ? "Tu alias" : "Alias para transferirle"}
      </div>
      <AliasCopyCard alias={person.alias} />

      {person.id === me.id && (
        <div className="mt-4">
          <EditProfileButton
            currentFullName={person.fullName}
            currentUsername={person.username}
            currentAlias={person.alias}
            currentBirthday={person.birthday}
            currentEmail={person.email}
          />
        </div>
      )}

      {person.id !== me.id && (
        <>
          <div className="mt-6 flex items-baseline justify-between gap-2.5 px-1">
            <span className="headline text-[23px]">Entre ustedes</span>
            <span className="text-[18px] font-semibold" style={{ color }}>
              {amount === 0 ? "A mano" : `${amount > 0 ? "Te debe" : "Le debés"} ${money(amount)}`}
            </span>
          </div>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {rows.map((row) => {
              const canUndo =
                row.kind === "payment" && (me.isAdmin || row.recordedBy === me.id);
              return (
                <div
                  key={`${row.kind}-${row.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3.5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{row.label}</span>
                    <span className="mt-0.5 block text-[14px] text-muted">{row.direction}</span>
                  </span>
                  <span className="text-[15px] font-semibold">{money(row.amount)}</span>
                  {canUndo && <DeletePaymentButton paymentId={row.id} />}
                </div>
              );
            })}
            {rows.length === 0 && (
              <div className="px-1 py-4 text-[15px] text-muted">Sin movimientos entre ustedes.</div>
            )}
          </div>
        </>
      )}

      {person.id !== me.id && (
        <PersonaCta counterpartyId={person.id} counterpartyName={person.username} amount={amount} />
      )}

      {me.isAdmin && person.id !== me.id && (
        <div className="mt-4 flex flex-col gap-2.5">
          <ToggleAdminButton personId={person.id} isAdmin={person.isAdmin} />
          <ResetPasswordButton
            personId={person.id}
            personName={person.username}
            hasEmail={Boolean(person.email)}
          />
          <DeletePersonButton personId={person.id} personName={person.username} />
        </div>
      )}
    </div>
  );
}
