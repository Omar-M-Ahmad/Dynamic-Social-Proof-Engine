import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { LoadError } from "@/components/feedback/load-error";
import { requireViewer } from "@/lib/auth/guards";

/** Real, database-backed workspace — subscribers only (enforced server-side). */
export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const access = await requireViewer(locale, "workspace");
  if (!access.ok) return <LoadError />;

  const { name, email } = access.data;

  return (
    <DashboardShell variant="workspace" account={{ name, email }}>
      {children}
    </DashboardShell>
  );
}
