"use server";

import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db/client";
import { payments } from "@/lib/db/schema";
import { requireCurrentUser } from "@/lib/auth/session";
import { notifyUsers } from "@/lib/notify";
import { readCompensation, writeCompensation } from "@/lib/compensation";
import { ledgerBetween } from "@/lib/balances";
import { getAllUsers, getExpensesWithParticipants, getPayments } from "@/lib/data/queries";
import { money } from "@/lib/format";
import { peopleIn, simplifyDebts, stepKey } from "@/lib/simplify";

export async function createPayment(input: {
  counterpartyId: string;
  amount: number;
  direction: "pay" | "collect";
  /** Saldo que se veía al tocar el botón: si ya cambió, no se registra. */
  expectedNet?: number;
}): Promise<string> {
  const me = await requireCurrentUser();
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("El monto tiene que ser mayor a cero");
  }

  if (input.expectedNet !== undefined) {
    const [allExpenses, allPayments] = await Promise.all([
      getExpensesWithParticipants(),
      getPayments(),
    ]);
    const net = ledgerBetween(me.id, input.counterpartyId, allExpenses, allPayments).amount;
    if (Math.round(net) !== Math.round(input.expectedNet)) {
      throw new Error("Las cuentas cambiaron recién. Fijate de nuevo.");
    }
  }

  const fromUserId = input.direction === "pay" ? me.id : input.counterpartyId;
  const toUserId = input.direction === "pay" ? input.counterpartyId : me.id;

  const [created] = await db
    .insert(payments)
    .values({ fromUserId, toUserId, amount: input.amount, recordedBy: me.id })
    .returning({ id: payments.id });

  await notifyUsers([input.counterpartyId], {
    type: "payment_received",
    title:
      input.direction === "pay"
        ? `${me.username} te pagó`
        : `${me.username} marcó tu pago como recibido`,
    body: money(input.amount),
    targetType: "user",
    targetId: me.id,
  });

  revalidatePath("/personas");
  revalidatePath("/gastos");
  revalidatePath("/inicio");
  return created.id;
}

/**
 * Registra un paso de "menos transferencias". Se guarda como si la plata
 * hubiera pasado de mano en mano por cada deuda que cancela, así los saldos
 * entre cada par siguen cerrando. El plan se recalcula acá: si cambió desde
 * que se abrió la pantalla (o la otra persona ya lo marcó), no se registra.
 */
export async function settleStep(key: string) {
  const me = await requireCurrentUser();
  const [allUsers, allExpenses, allPayments] = await Promise.all([
    getAllUsers(),
    getExpensesWithParticipants(),
    getPayments(),
  ]);
  const plan = simplifyDebts(allUsers.map((u) => u.id), allExpenses, allPayments);
  const step = plan.steps.find((s) => stepKey(s) === key);
  if (!step) throw new Error("Las cuentas cambiaron recién. Cerrá y fijate de nuevo.");

  const people = peopleIn(step);
  const canSettle = step.from ? me.id === step.from || me.id === step.to : people.includes(me.id);
  if (!canSettle) throw new Error("Solo quien paga o quien cobra lo puede marcar");

  const nameOf = (id: string | null) => allUsers.find((u) => u.id === id)?.username ?? "?";
  const summary = step.from
    ? `${nameOf(step.from)} le pagó directo a ${nameOf(step.to)}`
    : `Deudas cruzadas entre ${people.map(nameOf).join(", ")}`;
  const note = step.legs.length > 1 ? writeCompensation(randomUUID(), summary) : null;

  await db.insert(payments).values(
    step.legs.map((leg) => ({
      fromUserId: leg.from,
      toUserId: leg.to,
      amount: leg.amount,
      note,
      recordedBy: me.id,
    })),
  );

  const target = { type: "payment_received", targetType: "user", targetId: me.id } as const;
  if (step.from && step.to) {
    const iPaid = me.id === step.from;
    await notifyUsers([iPaid ? step.to : step.from], {
      ...target,
      title: iPaid ? `${me.username} te pagó` : `${me.username} marcó tu pago como recibido`,
      body: money(step.amount),
    });
    await notifyUsers(
      people.filter((id) => id !== step.from && id !== step.to),
      {
        ...target,
        title: summary,
        body: `${money(step.amount)}. Se descontó de lo que te debían y de lo que debías: tu saldo total no cambia.`,
      },
    );
  } else {
    await notifyUsers(people.filter((id) => id !== me.id), {
      ...target,
      title: "Se cancelaron deudas cruzadas",
      body: `${money(step.amount)} entre ${people.map(nameOf).join(", ")}. Nadie tiene que transferir.`,
    });
  }

  revalidatePath("/transferencias");
  revalidatePath("/personas");
  revalidatePath("/gastos");
  revalidatePath("/inicio");
}

/** Deshacer un pago mal cargado: solo quien lo registró, o un admin. */
export async function deletePayment(paymentId: string) {
  const me = await requireCurrentUser();
  const payment = await db.query.payments.findFirst({ where: eq(payments.id, paymentId) });
  if (!payment) throw new Error("El pago no existe");
  if (!(me.isAdmin || payment.recordedBy === me.id)) {
    throw new Error("Solo quien registró este pago (o un admin) lo puede eliminar");
  }

  const compensation = readCompensation(payment.note);
  // Las partes de una compensación comparten la nota: borrar una sola dejaría
  // a alguien con una deuda que no es.
  const removed = await db
    .delete(payments)
    .where(
      payment.note && compensation
        ? eq(payments.note, payment.note)
        : eq(payments.id, paymentId),
    )
    .returning({ fromUserId: payments.fromUserId, toUserId: payments.toUserId });

  const others = removed.flatMap((p) => [p.fromUserId, p.toUserId]).filter((id) => id !== me.id);
  if (others.length) {
    await notifyUsers(others, {
      type: "payment_received",
      title: `${me.username} deshizo un pago`,
      body: compensation ?? money(payment.amount),
      targetType: "user",
      targetId: me.id,
    });
  }

  revalidatePath("/personas");
  revalidatePath("/gastos");
  revalidatePath("/inicio");
}
