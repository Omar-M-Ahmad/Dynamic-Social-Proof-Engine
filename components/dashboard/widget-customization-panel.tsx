"use client";

import { useState } from "react";
import { AppWindow, PanelBottomOpen, MessageSquareText, X, Star } from "lucide-react";
import { useTranslations } from "next-intl";

const TAB_KEYS = ["style", "position", "content", "advanced"] as const;
type TabKey = (typeof TAB_KEYS)[number];

const COLOR_SCHEMES = [
  { id: "indigo", hex: "#6366F1" },
  { id: "teal", hex: "#10B981" },
  { id: "orange", hex: "#F59E0B" },
  { id: "pink", hex: "#EF4444" },
  { id: "slate", hex: "#1F2937" },
] as const;

const WIDGET_TYPES = [
  { id: "popup", key: "popup", icon: AppWindow },
  { id: "slide-in", key: "slideIn", icon: PanelBottomOpen },
  { id: "toast", key: "toast", icon: MessageSquareText },
] as const;

export function WidgetCustomizationPanel() {
  const t = useTranslations("dashboard.widgetCustomization");
  const [activeTab, setActiveTab] = useState<TabKey>("style");
  const [activeColor, setActiveColor] = useState<(typeof COLOR_SCHEMES)[number]["id"]>("indigo");
  const [activeType, setActiveType] = useState<(typeof WIDGET_TYPES)[number]["id"]>("popup");
  const [previewVisible, setPreviewVisible] = useState(true);

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold text-gray-900">{t("title")}</h2>
      <p className="mt-0.5 text-xs text-gray-400">{t("subtitle")}</p>

      <div className="mt-4 flex gap-5 overflow-x-auto border-b border-gray-100">
        {TAB_KEYS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`-mb-px shrink-0 border-b-2 pb-2.5 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === "style" ? (
        <div className="mt-5 space-y-5">
          <div>
            <p className="mb-2.5 text-xs font-medium text-gray-500">{t("colorScheme")}</p>
            <div className="flex gap-2.5">
              {COLOR_SCHEMES.map((scheme) => (
                <button
                  key={scheme.id}
                  type="button"
                  aria-label={`${scheme.id} color scheme`}
                  onClick={() => setActiveColor(scheme.id)}
                  className="h-7 w-7 rounded-full transition-shadow"
                  style={{
                    backgroundColor: scheme.hex,
                    boxShadow:
                      activeColor === scheme.id
                        ? `0 0 0 2px white, 0 0 0 4px ${scheme.hex}`
                        : "none",
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium text-gray-500">{t("widgetType")}</p>
            <div className="grid grid-cols-3 gap-2.5">
              {WIDGET_TYPES.map(({ id, key, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveType(id)}
                  className={`flex flex-col items-center gap-2 rounded-lg border px-2 py-3 text-xs font-medium transition-colors ${
                    activeType === id
                      ? "border-brand-600 bg-brand-50 text-brand-600"
                      : "border-gray-100 text-gray-500 hover:border-gray-200"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                  {t(`types.${key}`)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2.5 text-xs font-medium text-gray-500">{t("preview")}</p>
            {previewVisible ? (
              <WidgetPreviewCard
                accentHex={COLOR_SCHEMES.find((c) => c.id === activeColor)!.hex}
                onDismiss={() => setPreviewVisible(false)}
              />
            ) : (
              <button
                type="button"
                onClick={() => setPreviewVisible(true)}
                className="w-full rounded-lg border border-dashed border-gray-200 py-3 text-xs font-medium text-gray-500 hover:border-gray-300"
              >
                {t("showPreview")}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-dashed border-gray-200 py-10 text-center text-sm text-gray-400">
          {t("comingSoon", { tab: t(`tabs.${activeTab}`) })}
        </div>
      )}
    </div>
  );
}

function WidgetPreviewCard({ accentHex, onDismiss }: { accentHex: string; onDismiss: () => void }) {
  const t = useTranslations("dashboard.widgetCustomization");

  return (
    <div className="relative rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss preview"
        className="absolute end-3 top-3 text-gray-300 hover:text-gray-400"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-500">
          SJ
        </div>
        <div>
          <p className="flex items-center gap-1 text-sm font-medium text-gray-900">
            {t("previewCustomer")}
            <span
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] text-white"
              style={{ backgroundColor: accentHex }}
            >
              ✓
            </span>
          </p>
          <p className="text-xs text-gray-400">{t("previewIndustry")}</p>
        </div>
      </div>
      <p className="mt-2.5 text-sm text-gray-600">{t("previewQuote")}</p>
      <div className="mt-2 flex gap-0.5 text-amber-400">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
        ))}
      </div>
    </div>
  );
}
