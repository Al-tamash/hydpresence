import type { PillarScore } from "@/lib/types";

export function PillarBars({ pillars }: { pillars: PillarScore[] }) {
  return (
    <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 print-break-avoid">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-border">
        <h2 className="font-display text-xl font-semibold text-ink">
          Five-pillar score breakdown
        </h2>
        <p className="text-xs text-muted">
          Vertical marker shows Hyderabad small business peer benchmark
        </p>
      </div>

      <div className="mt-5 space-y-5">
        {pillars.map((pillar) => {
          const barColor =
            pillar.percentage >= 75
              ? "bg-good"
              : pillar.percentage >= 45
                ? "bg-accent"
                : "bg-warn";

          return (
            <div key={pillar.key} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{pillar.label}</span>
                <div className="flex items-baseline gap-3 text-xs font-mono-data">
                  <span className="text-muted">
                    Peer avg {pillar.hyderabadBenchmarkPct}%
                  </span>
                  <span className="font-semibold text-ink">
                    {pillar.score} / {pillar.maxScore} ({pillar.percentage}%)
                  </span>
                </div>
              </div>

              <div className="relative h-2.5 w-full rounded-full bg-subtle overflow-visible">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-300`}
                  style={{ width: `${pillar.percentage}%` }}
                />
                <div
                  title={`Hyderabad benchmark: ${pillar.hyderabadBenchmarkPct}%`}
                  aria-hidden="true"
                  className="absolute -top-1 h-4.5 w-0.5 bg-ink/70"
                  style={{ left: `${pillar.hyderabadBenchmarkPct}%` }}
                />
              </div>

              <p className="text-xs text-muted leading-relaxed">{pillar.summary}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
