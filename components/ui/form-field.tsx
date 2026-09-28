import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export const fieldClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:border-brand-600 focus:outline-none";

/** Shared border override applied when a field has a validation error. */
export const fieldErrorClass = "border-rose-300 focus:border-rose-500";

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  /** Optional helper text shown under the control (hidden while an error is shown). */
  hint?: string;
  /** Optional validation message; rendered with role="alert" for screen readers. */
  error?: string;
  children: React.ReactNode;
}

function FieldWrapper({ label, htmlFor, hint, error, children }: FieldWrapperProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-gray-500">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="mt-1.5 text-xs text-gray-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Wires a control to its error/hint element for assistive technology. */
export function describedBy(id: string, error?: string, hint?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

export function TextField({
  label,
  id,
  hint,
  error,
  className = "",
  ...props
}: { label: string; hint?: string; error?: string } & InputHTMLAttributes<HTMLInputElement> & {
  id: string;
}) {
  return (
    <FieldWrapper label={label} htmlFor={id} hint={hint} error={error}>
      <input
        id={id}
        className={`${fieldClass} ${error ? fieldErrorClass : ""} ${className}`}
        {...describedBy(id, error, hint)}
        {...props}
      />
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  id,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string }) {
  return (
    <FieldWrapper label={label} htmlFor={id}>
      <textarea id={id} className={`${fieldClass} resize-none`} {...props} />
    </FieldWrapper>
  );
}

export function SelectField({
  label,
  id,
  children,
  ...props
}: { label: string } & SelectHTMLAttributes<HTMLSelectElement> & { id: string }) {
  return (
    <FieldWrapper label={label} htmlFor={id}>
      <select id={id} className={fieldClass} {...props}>
        {children}
      </select>
    </FieldWrapper>
  );
}
