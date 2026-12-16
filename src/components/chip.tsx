import type { ComponentProps } from "react";

type Props = ComponentProps<"button"> & {
  active?: boolean;
};

export function Chip({ active = false, className = "", ...props }: Props) {
  return (
    <button
      type="button"
      className={`h-11 shrink-0 rounded-full border-2 border-ink px-5 text-base font-bold ${
        active ? "bg-ink text-cream" : "bg-transparent text-ink"
      } ${className}`}
      {...props}
    />
  );
}
