"use client";

import { useState } from "react";
import { MobileTopbar } from "@/components/dashboard/mobile-topbar";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DemoBanner } from "@/components/dashboard/demo-banner";
import { DemoProvider } from "@/lib/demo/store";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <DemoProvider>
      <div className="h-screen bg-[#F8F9FC] lg:flex">
        <DashboardSidebar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <MobileTopbar onOpenMenu={() => setMobileMenuOpen(true)} />
          <DemoBanner />

          <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:overflow-y-auto">{children}</main>
        </div>
      </div>
    </DemoProvider>
  );
}
