"use client";

import { useState } from "react";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { MobileTopbar } from "@/components/dashboard/mobile-topbar";
import { NAV_CONFIG, type DashboardVariant } from "@/components/dashboard/nav-config";
import { DashboardSidebar, type SidebarAccount } from "@/components/dashboard/sidebar";

interface DashboardShellProps {
  variant: DashboardVariant;
  account: SidebarAccount;
  children: React.ReactNode;
}

/**
 * Chrome shared by the sample-data dashboard and the real workspace: sidebar,
 * mobile drawer and content frame. Only the nav items and the "sample data"
 * banner differ, so both dashboards stay visually identical by construction.
 */
export function DashboardShell({ variant, account, children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { items, rootHref } = NAV_CONFIG[variant];

  return (
    <div className="h-screen bg-[#F8F9FC] lg:flex">
      <DashboardSidebar
        items={items}
        rootHref={rootHref}
        account={account}
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopbar onOpenMenu={() => setMobileMenuOpen(true)} />
        {variant === "demo" ? <DemoBanner /> : null}

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
