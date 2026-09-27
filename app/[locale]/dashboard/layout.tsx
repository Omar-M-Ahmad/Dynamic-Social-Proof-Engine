"use client";

import { MobileTopbar } from "@/components/dashboard/mobile-topbar";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { useState } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="h-screen bg-[#F8F9FC] lg:flex">
      <DashboardSidebar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopbar onOpenMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
