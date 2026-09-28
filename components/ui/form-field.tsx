import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const fieldClass =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:border-brand-600 focus:outline-none";

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}

function FieldWrapper({ label, htmlFor, children }: FieldWrapperProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-gray-500">
        {label}
      </label>
      {children}
    </div>
  );
}

export function TextField({
  label,
  id,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return (
    <FieldWrapper label={label} htmlFor={id}>
      <input id={id} className={fieldClass} {...props} />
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
