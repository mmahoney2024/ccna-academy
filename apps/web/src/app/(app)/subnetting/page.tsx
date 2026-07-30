import { PageHeader } from "@/components/ui";
import { SubnettingGame } from "@/components/subnetting/subnetting-game";

export default function SubnettingPage() {
  return (
    <>
      <PageHeader
        title="Subnetting"
        subtitle="Endless subnetting drills — build a streak and sharpen your speed."
      />
      <SubnettingGame />
    </>
  );
}
