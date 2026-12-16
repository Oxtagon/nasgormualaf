import type { ReactNode } from "react";
import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="mx-auto w-full max-w-[390px]">
        <main className="pb-[calc(84px+env(safe-area-inset-bottom))]">{children}</main>
      </div>
      <TabBar />
    </>
  );
}
