import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  right?: ReactNode;
  back?: string;
};

export function AppHeader({ title, right, back }: Props) {
  return (
    <header className="sticky top-0 z-20 bg-brand">
      <div className="mx-auto flex h-[72px] w-full max-w-[390px] items-center gap-2 px-6 md:max-w-[720px] lg:max-w-[1040px]">
        {back && (
          <Link
            href={back}
            aria-label="Kembali"
            className="-ml-3 flex size-11 items-center justify-center rounded-full active:bg-black/10"
          >
            <ChevronLeft className="size-8" strokeWidth={2.5} />
          </Link>
        )}
        <h1 className="text-[28px] leading-none">{title}</h1>
        {right && <div className="ml-auto">{right}</div>}
      </div>
    </header>
  );
}
