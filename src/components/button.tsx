import type { ComponentProps } from "react";

type Variant = "dark" | "orange" | "blue" | "outline" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  dark: "bg-ink text-cream",
  orange: "border-2 border-ink bg-brand text-ink",
  blue: "bg-in text-white",
  outline: "border-2 border-ink bg-transparent text-ink",
  danger: "border-2 border-out bg-transparent text-out",
};

const SIZE: Record<Size, string> = {
  sm: "h-10 px-4 text-base",
  md: "h-12 px-5 text-lg",
  lg: "h-[58px] px-6 text-xl",
};

type Props = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

export function Button({ variant = "dark", size = "md", className = "", ...props }: Props) {
  return (
    <button
      className={`flex items-center justify-center gap-2 rounded-full font-extrabold disabled:opacity-50 ${VARIANT[variant]} ${SIZE[size]} ${className}`}
      {...props}
    />
  );
}
