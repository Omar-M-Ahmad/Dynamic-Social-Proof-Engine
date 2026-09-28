import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "dangerOutline";

const VARIANT_CLASS: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-600/90",
  secondary: "border border-gray-200 text-gray-700 hover:bg-gray-50",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
  dangerOutline: "border border-rose-200 text-rose-600 hover:bg-rose-50",
};

/** Class string shared by <Button> and any element that must look like one (e.g. a logout <button> inside a form). */
export function buttonClasses(variant: Variant = "primary", className = ""): string {
  return `rounded-lg px-4 py-2 text-sm font-medium transition-colors ${VARIANT_CLASS[variant]} ${className}`.trim();
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

/** Single source of truth for dashboard button styling. */
export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, className)}
      {...props}
    />
  );
}
