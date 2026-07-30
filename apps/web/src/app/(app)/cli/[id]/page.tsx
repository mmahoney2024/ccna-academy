import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { getLab } from "@/lib/cli/labs";
import { CliLabTerminal } from "@/components/cli/cli-lab";

export default function CliLabPage({ params }: { params: { id: string } }) {
  const lab = getLab(params.id);
  if (!lab) notFound();

  return (
    <>
      <PageHeader
        title={lab.title}
        subtitle={lab.summary}
        actions={
          <Link
            href="/cli"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            All labs
          </Link>
        }
      />
      <CliLabTerminal lab={lab} />
    </>
  );
}
