export default function MethodologyPage() {
  const rubric = [
    {
      pillar: "1. Website & Mobile Readiness",
      weight: "25 pts",
      criteria:
        "Owned domain (7), mobile viewport responsiveness (7), HTTPS security (5), direct Click-to-Call or WhatsApp CTA (6).",
      basis: "Chapter 1.7, Chapter 4.5 & Live HTML Inspection",
    },
    {
      pillar: "2. Google Business Profile (GBP)",
      weight: "25 pts",
      criteria:
        "Claimed & verified profile (9), accurate hours/pin/phone (6), recent storefront photos (5), services listed (5).",
      basis: "Chapter 1.8 & Chapter 4.6",
    },
    {
      pillar: "3. Local Search & NAP Consistency",
      weight: "15 pts",
      criteria:
        "Identical Name-Address-Phone across listings (6), Hyderabad neighborhood keywords (5), website linked inside GBP (4).",
      basis: "Chapter 1.9 & Chapter 4.6",
    },
    {
      pillar: "4. Online Reviews & Reputation",
      weight: "20 pts",
      criteria:
        "Volume-weighted star rating credibility (8), total review count (4), monthly recency cadence (4), owner replies (4).",
      basis: "Chapter 4.9 (Luca 2016; BrightLocal evidence)",
    },
    {
      pillar: "5. Social Presence & Response Speed",
      weight: "15 pts",
      criteria:
        "1–2 focused active platforms (5), weekly posting consistency (4), same-day or under-2-hour inquiry replies (6).",
      basis: "Chapter 4.7 & Chapter 4.8",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
          Scoring methodology &amp; research formulas
        </h1>
        <p className="mt-3 text-base text-muted leading-relaxed max-w-[68ch]">
          HydPresence operationalizes the conceptual framework developed in the BCA Major Project{" "}
          <em>Impact of Digital Presence on Growth of Small Businesses in Hyderabad</em> (ETMJ100),
          grounded in TAM, Diffusion of Innovations, TOE, and Resource-Based View theory.
        </p>
      </header>

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-border">
          <h2 className="font-display text-xl font-semibold text-ink">
            100-point weighted scoring rubric
          </h2>
          <p className="text-sm text-muted mt-1">
            Every business audit is evaluated deterministically with zero hidden weights.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-paper/70 text-xs font-semibold text-muted">
                <th className="py-3 px-5">Pillar</th>
                <th className="py-3 px-4 whitespace-nowrap">Max Weight</th>
                <th className="py-3 px-4">Evaluation Signals</th>
                <th className="py-3 px-5">Study Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rubric.map((row) => (
                <tr key={row.pillar}>
                  <td className="py-3.5 px-5 font-medium text-ink whitespace-nowrap">
                    {row.pillar}
                  </td>
                  <td className="py-3.5 px-4 font-mono-data font-semibold text-accent whitespace-nowrap">
                    {row.weight}
                  </td>
                  <td className="py-3.5 px-4 text-muted leading-relaxed">{row.criteria}</td>
                  <td className="py-3.5 px-5 text-xs text-muted whitespace-nowrap">{row.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">
          Analytical formulas (Appendix D implementation)
        </h2>
        <div className="space-y-3 text-sm text-muted leading-relaxed max-w-[70ch]">
          <div className="rounded-md bg-paper border border-border p-4">
            <p className="font-medium text-ink">Customer Readiness Gap (Percentage Points)</p>
            <p className="mt-1 font-mono-data text-xs text-accent">
              Gap = max(0, Household Internet Access [86.3%] − Business Maturity Score)
            </p>
            <p className="mt-1.5 text-xs">
              Captures the distance between urban consumer digital readiness (MoSPI CMS: Telecom,
              2025) and a small business&apos;s actual discoverability.
            </p>
          </div>

          <div className="rounded-md bg-paper border border-border p-4">
            <p className="font-medium text-ink">Relative Adoption Growth (%)</p>
            <p className="mt-1 font-mono-data text-xs text-accent">
              Relative Growth = ((Later Value − Earlier Value) ÷ Earlier Value) × 100
            </p>
            <p className="mt-1.5 text-xs">
              Used to track unincorporated enterprise internet adoption growth from 26.68% (2023–24)
              to 39.37% (2025) — a 47.6% relative increase (MoSPI ASUSE).
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-xl font-semibold text-ink">
          Technical architecture &amp; security safeguards
        </h2>
        <ul className="space-y-2 text-sm text-muted leading-relaxed list-disc pl-5 max-w-[70ch]">
          <li>
            <strong className="text-ink">Live Website Inspector:</strong> Server-side HTML parser
            protected by strict SSRF guards (blocks localhost, private RFC1918/IPv6 ranges, DNS
            rebinding, and non-HTTP schemes), an 8-second timeout, and a 2 MB response size cap.
          </li>
          <li>
            <strong className="text-ink">Persistence Layer:</strong> Drizzle ORM connected to Neon
            serverless PostgreSQL over HTTPS (`@neondatabase/serverless`), paired with an automatic
            local JSON fallback so academic evaluators can test the app with zero setup.
          </li>
          <li>
            <strong className="text-ink">Verification:</strong> Core scoring math, roadmap
            prioritization, SSRF protection, and repository logic are covered by automated Vitest
            unit tests.
          </li>
        </ul>
      </section>
    </div>
  );
}
