import { AuditWorkspace } from "@/components/audit-workspace";
import { listAudits } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const audits = await listAudits();
  const avgScore =
    audits.length > 0
      ? Math.round(
          audits.reduce((sum, item) => sum + item.breakdown.totalScore, 0) / audits.length
        )
      : 0;

  return (
    <AuditWorkspace
      sampleAudits={audits}
      averageHyderabadScore={avgScore}
      totalAuditsCount={audits.length}
    />
  );
}
