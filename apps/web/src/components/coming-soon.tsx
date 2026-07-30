import { Card, PageHeader } from "@/components/ui";

export function ComingSoon({
  title,
  subtitle,
  milestone,
  description,
}: {
  title: string;
  subtitle: string;
  milestone: string;
  description: string;
}) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="flex flex-col items-center gap-3 py-16 text-center">
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {milestone}
        </span>
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      </Card>
    </>
  );
}
