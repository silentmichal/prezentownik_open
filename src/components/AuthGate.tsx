import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";

export function AuthGate({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
