import { getCurrentUser } from "@/lib/auth/session";
import {
  getDueCards,
  getFlashcardCounts,
} from "@/lib/flashcards/service";
import { Card, PageHeader, StatTile } from "@/components/ui";
import { FlashcardReview } from "@/components/flashcards/flashcard-review";
import { AddStarterDeck } from "@/components/flashcards/add-starter-deck";
import { STARTER_DECK } from "@/lib/flashcards/starter-deck";

export const dynamic = "force-dynamic";

export default async function FlashcardsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const counts = await getFlashcardCounts(user.id);

  if (counts.total === 0) {
    return (
      <>
        <PageHeader
          title="Flashcards"
          subtitle="Spaced-repetition review that adapts to what you forget."
        />
        <Card className="flex flex-col items-center gap-4 py-16 text-center">
          <span className="text-4xl">🗂️</span>
          <p className="max-w-md text-sm text-muted-foreground">
            Get started with a deck of {STARTER_DECK.length} core CCNA concept
            cards. Reviews are scheduled with the SM-2 algorithm — cards you find
            hard come back sooner, ones you know drift further out.
          </p>
          <AddStarterDeck />
        </Card>
      </>
    );
  }

  const due = counts.due > 0 ? await getDueCards(user.id) : [];

  return (
    <>
      <PageHeader
        title="Flashcards"
        subtitle="Spaced-repetition review that adapts to what you forget."
      />

      <section className="mb-8 grid grid-cols-3 gap-4">
        <StatTile label="Due now" value={String(counts.due)} />
        <StatTile label="Total cards" value={String(counts.total)} />
        <StatTile label="New" value={String(counts.fresh)} />
      </section>

      {counts.newStarter > 0 && (
        <Card className="mb-8 flex flex-col gap-3 border-primary/30 bg-primary/5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {counts.newStarter} new concept{counts.newStarter === 1 ? "" : "s"}{" "}
            {counts.newStarter === 1 ? "card is" : "cards are"} available to add to
            your deck.
          </p>
          <AddStarterDeck label={`Add ${counts.newStarter} new cards`} />
        </Card>
      )}

      {due.length > 0 ? (
        <FlashcardReview cards={due} />
      ) : (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="text-4xl">✅</span>
          <h2 className="text-lg font-semibold text-foreground">All caught up</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            No cards are due right now. Check back later — the schedule brings
            them around as you&apos;re about to forget.
          </p>
        </Card>
      )}
    </>
  );
}
