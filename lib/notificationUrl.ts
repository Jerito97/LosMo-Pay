export function notificationUrl(notif: {
  type: string;
  targetType?: "expense" | "user" | null;
  targetId?: string | null;
}): string {
  if (notif.type === "birthday") return "/personas?ver=cumples";
  if (notif.targetType === "expense" && notif.targetId) return `/gastos/${notif.targetId}`;
  if (notif.type === "payment_received" && notif.targetId) return `/personas/${notif.targetId}`;
  return "/gastos";
}
