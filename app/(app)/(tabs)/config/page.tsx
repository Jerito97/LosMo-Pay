import { requireCurrentUser } from "@/lib/auth/session";
import { Avatar } from "@/components/ui/Avatar";
import { formatBirthdayFull } from "@/lib/format";
import { ConfigToggles } from "@/components/config/ConfigToggles";
import { PushOptIn } from "@/components/push/PushOptIn";
import { LogoutButton } from "@/components/config/LogoutButton";

export default async function ConfigPage() {
  const me = await requireCurrentUser();
  const prefs = me.notifPrefs;
  const theme = me.themePref as "claro" | "oscuro" | "sistema";

  return (
    <div className="px-5 pb-8">
      <div className="page-top -mx-5 bg-hero px-5 pb-5 text-onhero">
        <h1 className="headline text-[60px] leading-[0.88]">Ajustes</h1>
        <div className="mt-4 flex items-center gap-3.5">
          <Avatar userId={me.id} size={64} />
          <span className="min-w-0">
            <span className="headline block text-[32px] leading-[0.9] break-words">{me.username}</span>
            <span className="mt-1 block text-[16px] text-onhero2">
              {me.alias}, {formatBirthdayFull(me.birthday)}
            </span>
          </span>
        </div>
      </div>

      <ConfigToggles prefs={prefs} theme={theme} />

      <PushOptIn />

      <LogoutButton />
    </div>
  );
}
