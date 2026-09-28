"use client";

import { StatCard, type StatCardData } from "@/components/dashboard/stat-card";
import { useDemoStore } from "@/lib/demo/store";
import {
  STATIC_CLICKS,
  STATIC_CONVERSION_RATE,
  STATIC_IMPRESSIONS,
} from "@/lib/demo/analytics-constants";

export function DashboardStatsGrid({ className = "" }: { className?: string }) {
  const { state } = useDemoStore();

  const stats: StatCardData[] = [
    { key: "impressions", value: STATIC_IMPRESSIONS, valueType: "count", deltaPercent: 24, icon: "eye" },
    { key: "clicks", value: STATIC_CLICKS, valueType: "count", deltaPercent: 32, icon: "click" },
    {
      key: "conversionRate",
      value: STATIC_CONVERSION_RATE,
      valueType: "percent",
      deltaPercent: 8,
      icon: "trend",
    },
    {
      key: "activeWidgets",
      value: state.domains.length,
      valueType: "count",
      deltaPercent: 0,
      icon: "widget",
    },
  ];

  return (
    <div className={className}>
      {stats.map((stat) => (
        <StatCard key={stat.key} stat={stat} />
      ))}
    </div>
  );
}
