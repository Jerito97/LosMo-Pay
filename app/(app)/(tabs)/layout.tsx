import { TabBar } from "@/components/ui/TabBar";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div
        className="flex flex-1 flex-col"
        style={{ paddingBottom: "calc(59px + max(14px, env(safe-area-inset-bottom)))" }}
      >
        {children}
      </div>
      <TabBar />
    </>
  );
}
