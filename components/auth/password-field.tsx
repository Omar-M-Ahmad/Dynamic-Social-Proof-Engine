"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { describedBy, fieldClass, fieldErrorClass } from "@/components/ui/form-field";

interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "id"> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

/**
 * Password input with a show/hide toggle. Kept dir="ltr" because passwords are
 * technical strings that must not be visually reordered by the Unicode bidi
 * algorithm inside the Arabic (RTL) layout.
 */
export function PasswordField({ id, label, hint, error, className = "", ...props }: PasswordFieldProps) {
  const t = useTranslations("auth.fields");
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-gray-500">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          dir="ltr"
          className={`${fieldClass} pe-10 text-start ${error ? fieldErrorClass : ""} ${className}`}
          {...describedBy(id, error, hint)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("hidePassword") : t("showPassword")}
          aria-pressed={visible}
          className="absolute inset-y-0 end-0 flex w-10 items-center justify-center text-gray-400 hover:text-gray-600"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
