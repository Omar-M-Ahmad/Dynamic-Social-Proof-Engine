"use client";

import { logoutAction } from "@/lib/auth/actions";

interface LogoutButtonProps {
  className?: string;
  /** Accessible name — required because icon-only usages have no text. */
  label: string;
  children: React.ReactNode;
}

/**
 * The one logout control used everywhere (navbar, sidebar, settings). It is a
 * real <form> posting to a Server Action, so it works without client-side JS
 * state and the session cookie is cleared server-side.
 */
export function LogoutButton({ className = "", label, children }: LogoutButtonProps) {
  return (
    <form action={logoutAction}>
      <button type="submit" aria-label={label} title={label} className={className}>
        {children}
      </button>
    </form>
  );
}
