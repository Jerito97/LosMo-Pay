import { requireCurrentUser } from "@/lib/auth/session";
import { formatBirthdayFull, initials } from "@/lib/format";
import { ConfigToggles } from "@/components/config/ConfigToggles";
import { PushOptIn } from "@/components/push/PushOptIn";
import { LogoutButton } from "@/components/config/LogoutButton";

export default async function ConfigPage() {
  const me = await requireCurrentUser();
  const prefs = me.notifPrefs;
  const theme = me.themePref as "claro" | "oscuro" | "sistema";

  return (
    <div className="page-top px-5 pb-8">
      <h1 className="headline text-[44px] leading-none">
        Ajustes
      </h1>

      <div className="mt-4.5 flex items-center gap-3.5 rounded-[20px] bg-wine p-4.5 text-onwine">
        <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-onwine text-[16px] font-bold text-wine">
          {initials(me.username)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[18px] font-semibold">{me.username}</span>
          <span className="mt-0.5 block text-[14px] text-onwine2">
            {me.alias} · {formatBirthdayFull(me.birthday)}
          </span>
        </span>
      </div>

      <ConfigToggles prefs={prefs} theme={theme} />

      <PushOptIn />

      <LogoutButton />
    </div>
  );
}
