import type { ComponentProps, ReactNode } from "react";

type FieldProps = {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
};

export function Field({ label, htmlFor, children, className = "" }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-3.5 block text-[15px] font-bold">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`h-[54px] w-full rounded-[18px] border-2 border-ink bg-white px-5 text-lg text-ink placeholder:text-muted/70 focus:ring-4 focus:ring-brand/40 focus:outline-none ${className}`}
      {...props}
    />
  );
}
