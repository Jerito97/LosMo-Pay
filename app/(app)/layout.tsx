import { FreshData } from "@/components/motion/FreshData";
import { OverlayProvider } from "@/components/providers/OverlayProvider";
import { NotificationsProvider } from "@/components/notifications/NotificationsProvider";
import { NotifDrawer } from "@/components/notifications/NotifDrawer";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh justify-center bg-desk">
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col bg-paper text-ink">
        {/* La hora y la batería del iPhone se escriben en blanco: van sobre bordó. */}
        <div className="fixed inset-x-0 top-0 z-30 mx-auto h-[env(safe-area-inset-top)] max-w-[430px] bg-hero vt-strip" />
        <NotificationsProvider>
          <OverlayProvider>
            <FreshData />
            {children}
            <NotifDrawer />
          </OverlayProvider>
        </NotificationsProvider>
      </div>
    </div>
  );
}
