import type { ReactNode } from "react";
import { LoadingScreen } from "@/components/loading-screen";
import { TabBar } from "@/components/tab-bar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="mx-auto w-full max-w-[390px] md:max-w-[720px] lg:max-w-[1040px]">
        <main className="pb-[calc(84px+env(safe-area-inset-bottom))]">{children}</main>
      </div>
      <TabBar />
      <LoadingScreen />
    </>
  );
}
