import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      data-reveal=""
      className={`rounded-[20px] border-2 border-line bg-white ${className}`}
      {...props}
    />
  );
}
