import { BenchmarkExplorer } from "@/components/benchmark-explorer";
import { listAudits } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function BenchmarksPage() {
  const audits = await listAudits();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="max-w-3xl mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
          Hyderabad small business benchmarks
        </h1>
        <p className="mt-3 text-base text-muted leading-relaxed max-w-[68ch]">
          Explore how audited small businesses across Hyderabad localities perform across websites,
          Google Business Profiles, local SEO, reviews, and customer response speed — set against
          official Indian enterprise adoption statistics.
        </p>
      </div>

      <BenchmarkExplorer initialAudits={audits} />
    </div>
  );
}
