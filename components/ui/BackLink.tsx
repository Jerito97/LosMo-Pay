import Link from "next/link";
import { ChevronLeft } from "@/components/ui/icons";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} prefetch transitionTypes={["nav-back"]} className="-ml-2 flex min-h-11 items-center gap-1 text-[17px] font-semibold">
      <ChevronLeft />
      {children}
    </Link>
  );
}
