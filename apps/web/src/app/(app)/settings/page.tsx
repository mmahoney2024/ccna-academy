import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { Card, PageHeader } from "@/components/ui";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const settings = await prisma.settings.findUnique({
    where: { userId: user.id },
    select: { dailyGoal: true, examTimeLimitMin: true },
  });

  return (
    <>
      <PageHeader title="Settings" subtitle="Manage your account and preferences." />

      <div className="grid gap-6">
        <section>
          <h2 className="mb-3 text-sm font-semibold text-foreground">Appearance</h2>
          <Card className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Theme</p>
              <p className="text-xs text-muted-foreground">
                Choose light, dark, or match your system.
              </p>
            </div>
            <ThemeToggle />
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold text-foreground">Account</h2>
          <Card className="divide-y divide-border py-0">
            <Row label="Email" value={user.email} />
            <Row label="Display name" value={user.displayName ?? "—"} />
            <Row label="Role" value={user.role} />
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold text-foreground">Study</h2>
          <Card className="divide-y divide-border py-0">
            <Row label="Daily goal" value={`${settings?.dailyGoal ?? 20} questions`} />
            <Row
              label="Exam time limit"
              value={`${settings?.examTimeLimitMin ?? 120} minutes`}
            />
          </Card>
        </section>
      </div>
    </>
  );
}
