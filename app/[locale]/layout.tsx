import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ToastProvider } from "@/components/ui/toast";
import "../globals.css";

export const metadata: Metadata = {
  title: "Dynamic Social Proof Engine",
  description: "Hyper-personalized social proof widget for B2B SaaS landing pages.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const RTL_LOCALES = new Set(["ar"]);

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const isRtl = RTL_LOCALES.has(locale);

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"} className="scroll-smooth" data-scroll-behavior="smooth">
      <body className={`${isRtl ? "font-arabic" : "font-sans"} antialiased`}>
        <NextIntlClientProvider messages={messages}>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
