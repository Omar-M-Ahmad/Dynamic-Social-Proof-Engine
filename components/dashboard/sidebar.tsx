"use client";

import { LogOut, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LogoutButton } from "@/components/auth/logout-button";
import type { NavItem } from "@/components/dashboard/nav-config";

export interface SidebarAccount {
  name: string;
  email: string;
}

interface DashboardSidebarProps {
  items: readonly NavItem[];
  rootHref: string;
  account: SidebarAccount;
  /** Controls the mobile slide-in drawer. Always visible on large screens. */
  open: boolean;
  onClose: () => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function DashboardSidebar({ items, rootHref, account, open, onClose }: DashboardSidebarProps) {
  const t = useTranslations("nav");
  const tSidebar = useTranslations("sidebar");
  const tCommon = useTranslations("common");
  const pathname = usePathname();

  return (
    <>
      {/* Mobile scrim */}
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-gray-900/40 lg:hidden"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 start-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-e border-gray-100 bg-white transition-transform duration-200 sm:w-64 lg:sticky lg:top-0 lg:z-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "max-lg:-translate-x-full max-lg:rtl:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-6">
          <Link href="/" onClick={onClose} className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600">
              <Sparkles className="h-5 w-5 text-white" strokeWidth={2.25} />
            </div>
            <div>
              <p className="text-[15px] font-semibold leading-tight text-gray-900">
                {tSidebar("brand")}
              </p>
              <p className="text-xs leading-tight text-gray-400">{tSidebar("tagline")}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="text-gray-400 hover:text-gray-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {items.map(({ href, key, icon: Icon }) => {
            const isActive = href === rootHref ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-600"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                {t(key)}
              </Link>
            );
          })}
        </nav>

        <div className="mx-3 mb-4 mt-4 flex shrink-0 items-center gap-3 rounded-lg border border-gray-100 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-900 text-xs font-semibold text-white">
            {getInitials(account.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">{account.name}</p>
            <p className="truncate text-xs text-gray-400" dir="ltr">
              {account.email}
            </p>
          </div>
          <LogoutButton
            label={tCommon("logout")}
            className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600"
          >
            <LogOut className="h-4 w-4 rtl:-scale-x-100" />
          </LogoutButton>
        </div>
      </aside>
    </>
  );
}
