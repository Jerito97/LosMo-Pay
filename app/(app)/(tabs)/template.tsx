import { PageTransition } from "@/components/motion/PageTransition";

export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition still>{children}</PageTransition>;
}
