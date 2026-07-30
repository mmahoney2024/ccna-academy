import Link from "next/link";
import { PageHeader, Card } from "@/components/ui";
import { IconCli } from "@/components/icons";
import { CLI_LABS } from "@/lib/cli/labs";

export default function CliPage() {
  return (
    <>
      <PageHeader
        title="CLI Lab"
        subtitle="Practice IOS configuration in a realistic simulator that grades your device state."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {CLI_LABS.map((lab) => (
          <Link key={lab.id} href={`/cli/${lab.id}`} className="group">
            <Card className="flex h-full flex-col transition-colors group-hover:border-primary/50">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-lg text-primary">
                <IconCli />
              </div>
              <h3 className="text-sm font-semibold text-foreground">{lab.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{lab.summary}</p>
              <span className="mt-3 text-xs font-medium text-muted-foreground">
                {lab.objectives.length} objectives
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
