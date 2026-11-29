import type { RoadmapItem } from "@/lib/types";

const PHASES: Array<RoadmapItem["phase"]> = ["Week 1–2", "Week 3–6", "Week 7–12"];

export function RoadmapTimeline({ roadmap }: { roadmap: RoadmapItem[] }) {
  return (
    <section className="bg-surface border border-border rounded-lg p-5 sm:p-6">
      <div className="pb-4 border-b border-border">
        <h2 className="font-display text-xl font-semibold text-ink">
          Prioritized 90-day local growth roadmap
        </h2>
        <p className="text-sm text-muted mt-1">
          Ordered by highest impact for lowest effort, mapped to the study&apos;s Chapter 6
          recommendations.
        </p>
      </div>

      <div className="mt-6 space-y-8">
        {PHASES.map((phase) => {
          const items = roadmap.filter((r) => r.phase === phase);
          if (items.length === 0) return null;

          return (
            <div key={phase} className="space-y-3 print-break-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">
                  {phase} — {items[0].phaseTitle}
                </h3>
                <span className="text-xs font-mono-data text-muted">
                  {items.length} {items.length === 1 ? "action" : "actions"}
                </span>
              </div>

              <ol className="divide-y divide-border border border-border rounded-md bg-paper/50">
                {items.map((item, idx) => (
                  <li key={item.id} className="p-4 flex items-start gap-3.5">
                    <span className="font-mono-data text-xs font-semibold text-accent bg-accent-soft h-6 w-6 rounded flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <div className="flex items-center gap-2 text-xs font-mono-data">
                          <span className="text-ink bg-subtle px-2 py-0.5 rounded">
                            Impact: {item.impact}
                          </span>
                          <span className="text-muted bg-surface border border-border px-2 py-0.5 rounded">
                            Effort: {item.effort}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1.5 text-sm text-muted leading-relaxed">
                        {item.actionStep}
                      </p>
                      <p className="mt-1.5 text-xs text-muted/80">{item.reportReference}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}
