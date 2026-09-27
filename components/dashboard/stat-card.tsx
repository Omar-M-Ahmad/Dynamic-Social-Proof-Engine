import { Eye, MousePointerClick, TrendingUp, Boxes, ArrowUp, ArrowDown } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { DashboardStat } from "@/lib/mock-dashboard-data";

const ICONS = {
  eye: Eye,
  click: MousePointerClick,
  trend: TrendingUp,
  widget: Boxes,
} as const;

export function StatCard({ stat }: { stat: DashboardStat }) {
  const t = useTranslations("dashboard.stats");
  const format = useFormatter();
  const Icon = ICONS[stat.icon];
  const isUp = stat.deltaPercent >= 0;

  const formattedValue =
    stat.valueType === "percent"
      ? format.number(stat.value / 100, { style: "percent", maximumFractionDigits: 1 })
      : format.number(stat.value);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50">
        <Icon className="h-[18px] w-[18px] text-brand-600" strokeWidth={2} />
      </div>
      <p className="text-sm text-gray-500">{t(`${stat.key}.label`)}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-gray-900">{formattedValue}</span>
        <span
          className={`flex items-center gap-0.5 text-xs font-medium ${
            isUp ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {isUp ? <ArrowUp className="h-3 w-3" strokeWidth={2.5} /> : <ArrowDown className="h-3 w-3" strokeWidth={2.5} />}
          {format.number(Math.abs(stat.deltaPercent) / 100, { style: "percent", maximumFractionDigits: 0 })}
        </span>
      </div>
      <p className="mt-1 text-xs text-gray-400">{t(`${stat.key}.helper`)}</p>
    </div>
  );
}
