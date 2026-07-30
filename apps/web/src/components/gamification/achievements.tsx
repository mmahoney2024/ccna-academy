import type {
  EvaluatedAchievement,
  StreakResult,
} from "@ccna/core/gamification";
import { Card, ProgressBar } from "@/components/ui";
import { Reveal } from "@/components/motion";

export function AchievementsSection({
  achievements,
  streak,
}: {
  achievements: EvaluatedAchievement[];
  streak: StreakResult;
}) {
  const earned = achievements.filter((a) => a.earned).length;

  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-foreground">Achievements</h2>
        <span className="text-xs text-muted-foreground">
          {earned}/{achievements.length} earned
        </span>
      </div>

      <Card className="mb-4 flex items-center gap-4">
        <span className="text-3xl">🔥</span>
        <div>
          <p className="text-2xl font-bold text-foreground">
            {streak.current} {streak.current === 1 ? "day" : "days"}
          </p>
          <p className="text-xs text-muted-foreground">
            Current study streak{streak.longest > 0 ? ` · best ${streak.longest}` : ""}
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {achievements.map((a, i) => (
          <Reveal key={a.key} delay={i * 0.03}>
            <Card
              className={`flex h-full flex-col items-center gap-1.5 py-4 text-center ${
                a.earned ? "border-primary/40 bg-primary/5" : ""
              }`}
            >
              <span className={`text-3xl ${a.earned ? "" : "opacity-30 grayscale"}`}>
                {a.icon}
              </span>
              <p className="text-sm font-semibold text-foreground">{a.title}</p>
              <p className="text-xs text-muted-foreground">{a.description}</p>
              {!a.earned && a.target > 1 && (
                <div className="mt-1 w-full">
                  <ProgressBar value={(a.progress / a.target) * 100} />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {a.progress}/{a.target}
                  </p>
                </div>
              )}
              {a.earned && (
                <span className="mt-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                  Earned
                </span>
              )}
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
