import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { LoadingScreen } from "@/components/loading-screen";
import { TabBar } from "@/components/tab-bar";
import { NAMA_COOKIE, verifikasiToken } from "@/lib/server/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const token = (await cookies()).get(NAMA_COOKIE)?.value;
  if (!verifikasiToken(token)) redirect("/login");

  return (
    <AuthGuard>
      <div className="mx-auto w-full max-w-[390px] md:max-w-[720px] lg:max-w-[1040px]">
        <main className="pb-[calc(84px+env(safe-area-inset-bottom))]">
          {children}
        </main>
      </div>
      <TabBar />
      <LoadingScreen />
    </AuthGuard>
  );
}
