import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  // The widget render endpoint is called cross-origin from every customer
  // site, so CORS is handled per-tenant inside the route handler itself
  // (lib/middleware/cors.ts) rather than with a static header here.
  typedRoutes: true,
};

export default withNextIntl(nextConfig);
