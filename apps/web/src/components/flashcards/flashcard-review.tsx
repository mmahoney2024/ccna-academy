"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  formatInterval,
  previewIntervalDays,
  type CardState,
  type Rating,
} from "@ccna/core/srs";
import { Card } from "@/components/ui";

export interface ReviewCard {
  id: string;
  front: string;
  back: string;
  state: CardState;
}

const RATING_META: { rating: Rating; label: string; cls: string }[] = [
  { rating: "again", label: "Again", cls: "border-danger/50 text-danger hover:bg-danger/10" },
  { rating: "hard", label: "Hard", cls: "border-warning/50 text-warning hover:bg-warning/10" },
  { rating: "good", label: "Good", cls: "border-primary/50 text-primary hover:bg-primary/10" },
  { rating: "easy", label: "Easy", cls: "border-success/50 text-success hover:bg-success/10" },
];

export function FlashcardReview({ cards }: { cards: ReviewCard[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [pending, setPending] = useState(false);

  const done = index >= cards.length;
  const card = done ? null : cards[index];

  async function rate(rating: Rating) {
    if (!card || pending) return;
    setPending(true);
    // Optimistically advance; record in the background.
    void fetch(`/api/flashcards/${card.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating }),
    }).catch(() => {});
    setReviewed((n) => n + 1);
    setFlipped(false);
    // Small delay lets the card flip back before the next front shows.
    setTimeout(() => {
      setIndex((i) => i + 1);
      setPending(false);
    }, 180);
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-md"
      >
        <Card className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="text-4xl">🎉</span>
          <h2 className="text-lg font-semibold text-foreground">Review complete</h2>
          <p className="text-sm text-muted-foreground">
            You reviewed {reviewed} {reviewed === 1 ? "card" : "cards"}. Come back
            when more are due.
          </p>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Done
          </button>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <span>{reviewed} reviewed</span>
      </div>
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-primary"
          animate={{ width: `${(index / cards.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Flip card */}
      <div style={{ perspective: 1200 }}>
        <motion.div
          key={card!.id}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.45 }}
          style={{ transformStyle: "preserve-3d", position: "relative" }}
          className="min-h-[15rem] w-full cursor-pointer"
          onClick={() => !flipped && setFlipped(true)}
        >
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Question
            </span>
            <p className="text-lg font-medium text-foreground">{card!.front}</p>
            <span className="mt-2 text-xs text-muted-foreground">Tap to reveal</span>
          </div>
          <div
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-6 text-center"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              Answer
            </span>
            <p className="text-base text-foreground">{card!.back}</p>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="mt-5">
        {!flipped ? (
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Show answer
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {RATING_META.map(({ rating, label, cls }) => (
              <button
                key={rating}
                type="button"
                disabled={pending}
                onClick={() => rate(rating)}
                className={`flex flex-col items-center gap-0.5 rounded-lg border bg-card px-2 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 ${cls}`}
              >
                <span>{label}</span>
                <span className="text-[11px] opacity-70">
                  {formatInterval(previewIntervalDays(card!.state, rating))}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
