import { PageHeader } from "@/components/ui";
import { TutorChat } from "@/components/tutor/tutor-chat";
import { isTutorConfigured } from "@/lib/tutor/service";

export const dynamic = "force-dynamic";

export default function TutorPage() {
  return (
    <>
      <PageHeader
        title="AI Tutor"
        subtitle="Ask anything about the CCNA 200-301 exam."
      />
      <TutorChat configured={isTutorConfigured()} />
    </>
  );
}
