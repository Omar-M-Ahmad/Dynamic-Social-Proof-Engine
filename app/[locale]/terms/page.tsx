import { useTranslations } from "next-intl";
import { LegalPageLayout, type LegalSection } from "@/components/legal/legal-page-layout";

export default function TermsPage() {
  const t = useTranslations("legalPages.terms");
  return (
    <LegalPageLayout
      title={t("title")}
      intro={t("intro")}
      sections={t.raw("sections") as LegalSection[]}
    />
  );
}
