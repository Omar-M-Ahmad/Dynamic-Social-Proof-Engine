import { EmbedScriptPanel } from '@/components/dashboard/embed-script-panel';
import { DashboardHeader } from '@/components/dashboard/header';
import { RecentReviewsTable } from '@/components/dashboard/reviews-table';
import { StatCard } from '@/components/dashboard/stat-card';
import { WidgetCustomizationPanel } from '@/components/dashboard/widget-customization-panel';
import { dashboardStats } from '@/lib/mock-dashboard-data';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        {/* Left column: stats + recent reviews */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-2">
            {dashboardStats.map((stat) => (
              <StatCard key={stat.key} stat={stat} />
            ))}
          </div>
          <RecentReviewsTable />
        </div>

        <div className="flex flex-col gap-6">
          {/* Middle column: widget appearance */}
          <WidgetCustomizationPanel />

          {/* Right column: embed script + widget status */}
          <EmbedScriptPanel />
        </div>
      </div>
    </div>
  );
}
