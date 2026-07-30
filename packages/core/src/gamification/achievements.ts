/**
 * Achievement definitions and evaluation. Pure and data-driven: each
 * achievement derives its progress from a stats snapshot, so the same rules run
 * server-side (to award them) and can be previewed anywhere.
 */

export interface GamificationStats {
  questionsAnswered: number;
  examsTaken: number;
  examsPassed: number;
  bestExamPct: number;
  cardsReviewed: number;
  currentStreak: number;
}

export interface AchievementDef {
  key: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  progress: (s: GamificationStats) => number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    key: "first-question",
    title: "First Steps",
    description: "Answer your first question.",
    icon: "🎯",
    target: 1,
    progress: (s) => s.questionsAnswered,
  },
  {
    key: "hundred-questions",
    title: "Getting Serious",
    description: "Answer 100 questions.",
    icon: "💯",
    target: 100,
    progress: (s) => s.questionsAnswered,
  },
  {
    key: "first-exam",
    title: "Test Taker",
    description: "Complete your first exam.",
    icon: "📝",
    target: 1,
    progress: (s) => s.examsTaken,
  },
  {
    key: "exam-passer",
    title: "Passing Grade",
    description: "Pass an exam (80% or higher).",
    icon: "✅",
    target: 1,
    progress: (s) => s.examsPassed,
  },
  {
    key: "sharpshooter",
    title: "Sharpshooter",
    description: "Score 90% or higher on an exam.",
    icon: "🏹",
    target: 90,
    progress: (s) => s.bestExamPct,
  },
  {
    key: "streak-3",
    title: "On a Roll",
    description: "Study 3 days in a row.",
    icon: "🔥",
    target: 3,
    progress: (s) => s.currentStreak,
  },
  {
    key: "streak-7",
    title: "Week Warrior",
    description: "Study 7 days in a row.",
    icon: "⚡",
    target: 7,
    progress: (s) => s.currentStreak,
  },
  {
    key: "card-reviewer",
    title: "Card Shark",
    description: "Review 25 flashcards.",
    icon: "🗂️",
    target: 25,
    progress: (s) => s.cardsReviewed,
  },
];

export interface EvaluatedAchievement {
  key: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  progress: number;
  earned: boolean;
}

export function evaluateAchievements(
  stats: GamificationStats
): EvaluatedAchievement[] {
  return ACHIEVEMENTS.map((a) => {
    const raw = a.progress(stats);
    const progress = Math.max(0, Math.min(a.target, raw));
    return {
      key: a.key,
      title: a.title,
      description: a.description,
      icon: a.icon,
      target: a.target,
      progress,
      earned: raw >= a.target,
    };
  });
}
