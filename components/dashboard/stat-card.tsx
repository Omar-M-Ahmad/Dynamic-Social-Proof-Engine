import { Eye, MousePointerClick, TrendingUp, Boxes, ArrowUp, ArrowDown } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

export type StatKey = "impressions" | "clicks" | "conversionRate" | "activeWidgets";
export type StatIcon = "eye" | "click" | "trend" | "widget";

export interface StatCardData {
  key: StatKey;
  value: number;
  /** Value is a plain count (formatted with thousands separators) or a percentage. */
  valueType: "count" | "percent";
  deltaPercent: number;
  icon: StatIcon;
}

const ICONS: Record<StatIcon, typeof Eye> = {
  eye: Eye,
  click: MousePointerClick,
  trend: TrendingUp,
  widget: Boxes,
};

export function StatCard({ stat }: { stat: StatCardData }) {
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
