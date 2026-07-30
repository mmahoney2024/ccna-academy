import "server-only";
import {
  cardStatus,
  dueDate,
  reviewCard,
  type CardState,
  type Rating,
} from "@ccna/core/srs";
import { prisma } from "@/lib/db";
import { STARTER_DECK } from "./starter-deck";

const STARTER_PREFIX = "starter:";

/** Create any missing starter-deck cards for the user. Idempotent. */
export async function seedStarterDeck(userId: string): Promise<number> {
  const topics = await prisma.topic.findMany({ select: { id: true, code: true } });
  const topicIdByCode = new Map(topics.map((t) => [t.code, t.id]));

  const existing = await prisma.flashcard.findMany({
    where: { userId, source: { startsWith: STARTER_PREFIX } },
    select: { source: true },
  });
  const have = new Set(existing.map((c) => c.source));

  const toCreate = STARTER_DECK.filter(
    (c) => !have.has(`${STARTER_PREFIX}${c.slug}`)
  ).map((c) => ({
    userId,
    topicId: topicIdByCode.get(c.topicCode) ?? null,
    front: c.front,
    back: c.back,
    source: `${STARTER_PREFIX}${c.slug}`,
  }));

  if (toCreate.length > 0) {
    await prisma.flashcard.createMany({ data: toCreate });
  }
  return toCreate.length;
}

export interface FlashcardCounts {
  total: number;
  due: number;
  fresh: number;
  /** Starter cards available that the user hasn't added yet. */
  newStarter: number;
}

export async function getFlashcardCounts(userId: string): Promise<FlashcardCounts> {
  const now = new Date();
  const [total, due, fresh, starterSeeded] = await Promise.all([
    prisma.flashcard.count({ where: { userId, status: { not: "SUSPENDED" } } }),
    prisma.flashcard.count({
      where: { userId, status: { not: "SUSPENDED" }, dueAt: { lte: now } },
    }),
    prisma.flashcard.count({ where: { userId, status: "NEW" } }),
    prisma.flashcard.count({
      where: { userId, source: { startsWith: STARTER_PREFIX } },
    }),
  ]);
  return {
    total,
    due,
    fresh,
    newStarter: Math.max(0, STARTER_DECK.length - starterSeeded),
  };
}

export interface ReviewCardData {
  id: string;
  front: string;
  back: string;
  state: CardState;
}

/** Due cards for a review session (client-safe, includes scheduling state so
 *  the UI can preview each rating's interval). */
export async function getDueCards(
  userId: string,
  limit = 30
): Promise<ReviewCardData[]> {
  const now = new Date();
  const cards = await prisma.flashcard.findMany({
    where: { userId, status: { not: "SUSPENDED" }, dueAt: { lte: now } },
    orderBy: { dueAt: "asc" },
    take: limit,
    select: {
      id: true,
      front: true,
      back: true,
      easeFactor: true,
      intervalDays: true,
      repetitions: true,
      lapses: true,
    },
  });
  return cards.map((c) => ({
    id: c.id,
    front: c.front,
    back: c.back,
    state: {
      easeFactor: c.easeFactor,
      intervalDays: c.intervalDays,
      repetitions: c.repetitions,
      lapses: c.lapses,
    },
  }));
}

/** Apply a rating to one card, updating its SM-2 schedule. */
export async function reviewFlashcard(
  userId: string,
  cardId: string,
  rating: Rating
): Promise<{ ok: boolean }> {
  const card = await prisma.flashcard.findFirst({
    where: { id: cardId, userId },
    select: {
      id: true,
      easeFactor: true,
      intervalDays: true,
      repetitions: true,
      lapses: true,
    },
  });
  if (!card) return { ok: false };

  const now = new Date();
  const next = reviewCard(
    {
      easeFactor: card.easeFactor,
      intervalDays: card.intervalDays,
      repetitions: card.repetitions,
      lapses: card.lapses,
    },
    rating
  );

  await prisma.flashcard.update({
    where: { id: cardId },
    data: {
      easeFactor: next.easeFactor,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      lapses: next.lapses,
      dueAt: dueDate(next.intervalDays, now),
      lastReviewedAt: now,
      status: cardStatus(next),
    },
  });
  return { ok: true };
}
