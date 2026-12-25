import { redirect } from "next/navigation";

// Los avisos de cumpleaños ya enviados todavía apuntan acá.
export default function FechasPage() {
  redirect("/personas?ver=cumples");
}
