"use client";

import { motion } from "framer-motion";
import { Card, ProgressBar } from "@/components/ui";

export interface DomainCardData {
  id: string;
  code: string;
  title: string;
  weight: number | null;
  objectives: number;
  mastery: number;
  colorVar: string;
}

export function DomainCards({ domains }: { domains: DomainCardData[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {domains.map((domain, i) => (
        <motion.div
          key={domain.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05, ease: "easeOut" }}
        >
          <Card className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="mt-0.5 h-9 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: `hsl(var(${domain.colorVar}))` }}
                />
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    Domain {domain.code}
                  </p>
                  <h3 className="text-sm font-semibold leading-tight text-foreground">
                    {domain.title}
                  </h3>
                </div>
              </div>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold"
                style={{
                  backgroundColor: `hsl(var(${domain.colorVar}) / 0.12)`,
                  color: `hsl(var(${domain.colorVar}))`,
                }}
              >
                {domain.weight}%
              </span>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                <span>{domain.objectives} objectives</span>
                <span>{domain.mastery}% mastery</span>
              </div>
              <ProgressBar value={domain.mastery} colorVar={domain.colorVar} />
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
