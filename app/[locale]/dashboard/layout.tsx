import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { LoadError } from "@/components/feedback/load-error";
import { requireViewer } from "@/lib/auth/guards";
import { DemoProvider } from "@/lib/demo/store";

/**
 * Sample-data dashboard. Guarded server-side: guests are sent to /login and
 * paying subscribers to the real /workspace. What renders here is always a
 * signed-in, unsubscribed member — shown under THEIR name and email.
 */
export default async function DemoDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const access = await requireViewer(locale, "demo");
  if (!access.ok) return <LoadError />;

  const { id, name, email } = access.data;
  const account = { name, email };

  return (
    <DemoProvider account={account} storageScope={id}>
      <DashboardShell variant="demo" account={account}>
        {children}
      </DashboardShell>
    </DemoProvider>
  );
}
