import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Plug,
  Settings,
  Settings2,
  Star,
  type LucideIcon,
} from "lucide-react";

export type DashboardVariant = "demo" | "workspace";

export interface NavItem {
  href: string;
  /** Key under the `nav` messages namespace. */
  key: string;
  icon: LucideIcon;
}

interface NavConfig {
  items: readonly NavItem[];
  /** The overview route; matched exactly so it isn't "active" on every sub-page. */
  rootHref: string;
}

/**
 * Sidebar structure per dashboard. Lives in a client-importable module because
 * icon components can't be serialized from a Server Component layout — the
 * layout passes only the `variant` string and the shell resolves it here.
 */
export const NAV_CONFIG: Record<DashboardVariant, NavConfig> = {
  demo: {
    rootHref: "/dashboard",
    items: [
      { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
      { href: "/dashboard/reviews", key: "reviews", icon: Star },
      { href: "/dashboard/widget-settings", key: "widgetSettings", icon: Settings },
      { href: "/dashboard/analytics", key: "analytics", icon: BarChart3 },
      { href: "/dashboard/billing", key: "billing", icon: CreditCard },
      { href: "/dashboard/settings", key: "settings", icon: Settings2 },
    ],
  },
  workspace: {
    rootHref: "/workspace",
    items: [
      { href: "/workspace", key: "overview", icon: LayoutDashboard },
      { href: "/workspace/connect", key: "connectSite", icon: Plug },
      { href: "/workspace/reviews", key: "reviews", icon: Star },
      { href: "/workspace/settings", key: "settings", icon: Settings2 },
    ],
  },
};
