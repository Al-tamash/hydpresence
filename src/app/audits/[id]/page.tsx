import { notFound } from "next/navigation";
import { PillarBars } from "@/components/pillar-bars";
import { ReportActions } from "@/components/report-actions";
import { RoadmapTimeline } from "@/components/roadmap-timeline";
import { TechnicalDiagnostics } from "@/components/technical-diagnostics";
import { getAuditById, listAudits } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function AuditDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const audit = await getAuditById(id);

  if (!audit) {
    notFound();
  }

  const allAudits = await listAudits();
  const hyderabadAvg =
    allAudits.length > 0
      ? Math.round(
          allAudits.reduce((sum, item) => sum + item.breakdown.totalScore, 0) / allAudits.length
        )
      : 58;
  const peerDelta = audit.breakdown.totalScore - hyderabadAvg;

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(audit.createdAt));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <ReportActions audit={audit} />

      {/* Executive Summary Header */}
      <section className="bg-surface border border-border rounded-lg p-5 sm:p-7 print-break-avoid">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              {audit.input.businessName}
            </h1>
            <p className="text-sm text-muted">
              {audit.input.category} · {audit.input.locality}, Hyderabad · Audited {formattedDate}
            </p>
            <p className="pt-2 text-sm text-ink leading-relaxed">
              Maturity classification:{" "}
              <strong className="font-semibold text-accent">
                {audit.breakdown.maturityTier}
              </strong>
              .{" "}
              {peerDelta >= 0
                ? `Scores ${peerDelta} points above the current Hyderabad sample average (${hyderabadAvg}/100).`
                : `Trails the current Hyderabad sample average (${hyderabadAvg}/100) by ${Math.abs(peerDelta)} points.`}
            </p>
          </div>

          <div className="flex items-baseline gap-2 md:text-right shrink-0">
            <span className="font-mono-data text-5xl font-semibold text-ink">
              {audit.breakdown.totalScore}
            </span>
            <span className="font-mono-data text-base text-muted">/ 100</span>
          </div>
        </div>

        <dl className="mt-6 pt-5 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <dt className="text-xs text-muted">Customer Readiness Gap</dt>
            <dd className="mt-1 font-mono-data text-lg font-semibold text-warn">
              {audit.breakdown.customerReadinessGapPoints} pts
            </dd>
            <p className="text-xs text-muted mt-0.5">vs. 86.3% household access</p>
          </div>
          <div>
            <dt className="text-xs text-muted">Google Rating</dt>
            <dd className="mt-1 font-mono-data text-lg font-semibold text-ink">
              {audit.input.reviewCount > 0 ? `${audit.input.averageRating.toFixed(1)} ★` : "None"}
            </dd>
            <p className="text-xs text-muted mt-0.5">
              {audit.input.reviewCount} total · {audit.input.reviewsPerMonth}/mo
            </p>
          </div>
          <div>
            <dt className="text-xs text-muted">Website Status</dt>
            <dd className="mt-1 text-base font-semibold text-ink">
              {!audit.input.hasWebsite
                ? "Offline"
                : audit.inspection
                  ? audit.inspection.reachable
                    ? `Live (HTTP ${audit.inspection.statusCode})`
                    : "Unreachable"
                  : "Active"}
            </dd>
            <p className="text-xs text-muted mt-0.5">
              {!audit.input.hasWebsite
                ? "No domain yet"
                : audit.inspection && !audit.inspection.reachable
                  ? audit.inspection.statusCode
                    ? `Returned HTTP ${audit.inspection.statusCode}`
                    : "Could not reach site"
                  : (audit.inspection?.httpsEnabled ?? audit.input.websiteHasHttps)
                    ? "HTTPS enabled"
                    : "HTTPS missing"}
            </p>
          </div>
          <div>
            <dt className="text-xs text-muted">Priority Actions</dt>
            <dd className="mt-1 font-mono-data text-lg font-semibold text-ink">
              {audit.roadmap.length}
            </dd>
            <p className="text-xs text-muted mt-0.5">Mapped to 90-day plan</p>
          </div>
        </dl>
      </section>

      <PillarBars pillars={audit.breakdown.pillars} />
      <TechnicalDiagnostics input={audit.input} inspection={audit.inspection} />
      <RoadmapTimeline roadmap={audit.roadmap} />
    </div>
  );
}
