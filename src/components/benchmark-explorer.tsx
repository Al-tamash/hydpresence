"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight } from "lucide-react";
import { NATIONAL_BENCHMARKS } from "@/lib/seed-data";
import {
  BUSINESS_CATEGORIES,
  HYDERABAD_LOCALITIES,
  type StoredAudit,
} from "@/lib/types";

export function BenchmarkExplorer({ initialAudits }: { initialAudits: StoredAudit[] }) {
  const [locality, setLocality] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    return initialAudits.filter((item) => {
      if (locality !== "all" && item.input.locality !== locality) return false;
      if (category !== "all" && item.input.category !== category) return false;
      return true;
    });
  }, [initialAudits, locality, category]);

  const stats = useMemo(() => {
    const count = filtered.length;
    if (count === 0) {
      return { count: 0, avgScore: 0, websitePct: 0, gbpPct: 0 };
    }
    const avgScore = Math.round(
      filtered.reduce((s, a) => s + a.breakdown.totalScore, 0) / count
    );
    const websitePct = Math.round(
      (filtered.filter((a) => a.input.hasWebsite).length / count) * 100
    );
    const gbpPct = Math.round(
      (filtered.filter((a) => a.input.gbpClaimed).length / count) * 100
    );
    return { count, avgScore, websitePct, gbpPct };
  }, [filtered]);

  const pillarAverages = useMemo(() => {
    const keys = [
      { key: "website", short: "Website" },
      { key: "gbp", short: "Google Profile" },
      { key: "localSeo", short: "Local SEO" },
      { key: "reviews", short: "Reviews" },
      { key: "socialEngagement", short: "Social & Reply" },
    ] as const;

    return keys.map(({ key, short }) => {
      const avgPct =
        filtered.length > 0
          ? Math.round(
              filtered.reduce((sum, audit) => {
                const p = audit.breakdown.pillars.find((x) => x.key === key);
                return sum + (p ? p.percentage : 0);
              }, 0) / filtered.length
            )
          : 0;
      return { pillar: short, avgPct };
    });
  }, [filtered]);

  return (
    <div className="space-y-8">
      {/* Filters & KPI strip */}
      <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label htmlFor="filter-locality" className="block text-xs font-medium text-muted mb-1.5">
              Filter by Hyderabad locality
            </label>
            <select
              id="filter-locality"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="all">All localities ({HYDERABAD_LOCALITIES.length})</option>
              {HYDERABAD_LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-muted mb-1.5">
              Filter by business category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="all">All categories ({BUSINESS_CATEGORIES.length})</option>
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex sm:justify-end">
            {(locality !== "all" || category !== "all") ? (
              <button
                type="button"
                onClick={() => {
                  setLocality("all");
                  setCategory("all");
                }}
                className="h-10 px-3.5 rounded-md border border-border-strong bg-subtle hover:bg-border/60 text-sm font-medium text-ink cursor-pointer"
              >
                Reset filters
              </button>
            ) : (
              <Link
                href="/"
                className="h-10 px-4 rounded-md bg-accent hover:bg-accent-hover text-white text-sm font-medium inline-flex items-center"
              >
                Add new audit
              </Link>
            )}
          </div>
        </div>

        <dl className="pt-5 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <dt className="text-xs text-muted">Audited Businesses</dt>
            <dd className="mt-1 font-mono-data text-2xl font-semibold text-ink">{stats.count}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Average Maturity Score</dt>
            <dd className="mt-1 font-mono-data text-2xl font-semibold text-accent">
              {stats.avgScore} / 100
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Website Adoption</dt>
            <dd className="mt-1 font-mono-data text-2xl font-semibold text-ink">
              {stats.websitePct}%
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Claimed Google Profile</dt>
            <dd className="mt-1 font-mono-data text-2xl font-semibold text-ink">
              {stats.gbpPct}%
            </dd>
          </div>
        </dl>
      </section>

      {/* Two Editorial Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-surface border border-border rounded-lg p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            Customer readiness vs. enterprise adoption (India)
          </h2>
          <p className="text-xs text-muted mt-1">
            MoSPI ASUSE (2022–25) unincorporated establishments using internet vs. 86.3% household
            internet access (CMS: Telecom 2025).
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...NATIONAL_BENCHMARKS.asuseInternetAdoption]}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 12, fill: "#52525B" }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: "#52525B" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E0D8",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="enterprisePct"
                  name="Small Businesses Online (%)"
                  fill="#0F766E"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="customerPct"
                  name="Household Internet Access (%)"
                  fill="#D6CFC4"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-surface border border-border rounded-lg p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            Average pillar performance (filtered Hyderabad sample)
          </h2>
          <p className="text-xs text-muted mt-1">
            Mean percentage score across the five digital presence pillars for the currently
            selected businesses.
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pillarAverages}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" vertical={false} />
                <XAxis dataKey="pillar" tick={{ fontSize: 11, fill: "#52525B" }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: "#52525B" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E0D8",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="avgPct"
                  name="Average Pillar Score (%)"
                  fill="#0F766E"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Directory table / compact mobile list */}
      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-border flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-ink">
            Audited Hyderabad businesses
          </h2>
          <p className="text-xs text-muted">
            Select any business to inspect its full technical diagnostics and 90-day roadmap
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-ink">
              No businesses match the selected locality and category filter.
            </p>
            <p className="text-xs text-muted mt-1">
              Reset filters to inspect all Hyderabad benchmarks or submit a new business in this
              segment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-paper/70 text-xs font-semibold text-muted">
                  <th className="py-3 px-5">Business</th>
                  <th className="py-3 px-4">Locality</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Category</th>
                  <th className="py-3 px-4 hidden md:table-cell">Rating</th>
                  <th className="py-3 px-4">Maturity Tier</th>
                  <th className="py-3 px-5 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((audit) => (
                  <tr
                    key={audit.id}
                    className="hover:bg-paper/80 transition-colors duration-150"
                  >
                    <td className="py-3.5 px-5 font-medium text-ink">
                      <Link
                        href={`/audits/${audit.id}`}
                        className="inline-flex items-center gap-1 hover:text-accent transition-colors"
                      >
                        <span>{audit.input.businessName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
                      </Link>
                      <span className="block sm:hidden text-xs text-muted mt-0.5">
                        {audit.input.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-muted whitespace-nowrap">
                      {audit.input.locality}
                    </td>
                    <td className="py-3.5 px-4 text-muted hidden sm:table-cell">
                      {audit.input.category}
                    </td>
                    <td className="py-3.5 px-4 font-mono-data text-xs text-ink hidden md:table-cell whitespace-nowrap">
                      {audit.input.reviewCount > 0
                        ? `${audit.input.averageRating.toFixed(1)} (${audit.input.reviewCount})`
                        : "—"}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-ink whitespace-nowrap">
                      {audit.breakdown.maturityTier}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono-data font-semibold text-ink whitespace-nowrap">
                      {audit.breakdown.totalScore} / 100
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
