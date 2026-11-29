"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Globe,
  Loader2,
  XCircle,
} from "lucide-react";
import { calculateAuditScore } from "@/lib/scoring";
import {
  BUSINESS_CATEGORIES,
  HYDERABAD_LOCALITIES,
  type AuditInput,
  type InquiryReplySpeed,
  type StoredAudit,
  type WebsiteInspection,
} from "@/lib/types";

interface AuditWorkspaceProps {
  sampleAudits: StoredAudit[];
  averageHyderabadScore: number;
  totalAuditsCount: number;
}

const DEFAULT_FORM: AuditInput = {
  businessName: "",
  category: "Restaurant / Bakery / Tiffin",
  locality: "Mehdipatnam",
  websiteUrl: "",
  hasWebsite: true,
  websiteMobileFriendly: false,
  websiteHasHttps: false,
  websiteHasContactCta: false,
  gbpClaimed: true,
  gbpAccurateInfo: true,
  gbpRecentPhotos: false,
  gbpServicesListed: false,
  napConsistent: false,
  localityKeywordsUsed: false,
  websiteLinkedToGbp: false,
  averageRating: 4.2,
  reviewCount: 25,
  reviewsPerMonth: 2,
  respondsToReviews: false,
  activeSocialPlatforms: 1,
  postsRegularly: false,
  inquiryReplySpeed: "same_day",
};

const REPLY_SPEED_OPTIONS: Array<{ value: InquiryReplySpeed; label: string }> = [
  { value: "within_2h", label: "Within 2 hours" },
  { value: "same_day", label: "Same day" },
  { value: "next_day", label: "Next day (24–48 hrs)" },
  { value: "slow_or_none", label: "Inconsistent or slow" },
];

export function AuditWorkspace({
  sampleAudits,
  averageHyderabadScore,
  totalAuditsCount,
}: AuditWorkspaceProps) {
  const router = useRouter();
  const [form, setForm] = useState<AuditInput>(DEFAULT_FORM);
  const [inspection, setInspection] = useState<WebsiteInspection | undefined>(undefined);
  const [inspecting, setInspecting] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const livePreview = useMemo(
    () => calculateAuditScore(form, inspection),
    [form, inspection]
  );

  function updateField<K extends keyof AuditInput>(key: K, value: AuditInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleInspectWebsite() {
    const rawUrl = form.websiteUrl?.trim() ?? "";
    if (!rawUrl) {
      setInspectError("Enter a public website URL first (for example, edonesolution.com).");
      return;
    }

    setInspecting(true);
    setInspectError(null);
    setInspection(undefined);

    try {
      const res = await fetch("/api/inspect-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: rawUrl }),
      });

      const data = (await res.json()) as {
        inspection?: WebsiteInspection;
        error?: string;
      };

      if (!res.ok || !data.inspection) {
        setInspectError(data.error ?? "Unable to inspect this website.");
        return;
      }

      const result = data.inspection;
      setInspection(result);

      if (result.reachable) {
        setForm((prev) => ({
          ...prev,
          hasWebsite: true,
          websiteUrl: result.finalUrl ?? prev.websiteUrl,
          websiteHasHttps: result.httpsEnabled,
          websiteMobileFriendly: result.hasMobileViewport,
          websiteHasContactCta:
            result.hasClickToCall || result.hasWhatsAppLink || prev.websiteHasContactCta,
          localityKeywordsUsed:
            result.detectedLocalityMentions.length > 0 || prev.localityKeywordsUsed,
          activeSocialPlatforms: Math.max(
            prev.activeSocialPlatforms,
            Math.min(result.detectedSocialLinks.length, 5)
          ),
        }));
      } else if (result.errorReason) {
        setInspectError(result.errorReason);
      }
    } catch {
      setInspectError("Network request failed while inspecting the website. You can still fill the checkboxes manually.");
    } finally {
      setInspecting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (form.businessName.trim().length < 2) {
      setSubmitError("Enter the business name (at least 2 characters) to generate the report.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        input: {
          ...form,
          businessName: form.businessName.trim(),
          websiteUrl: form.hasWebsite ? form.websiteUrl?.trim() || undefined : undefined,
        },
        inspection: form.hasWebsite ? inspection : undefined,
      };

      const res = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { audit?: StoredAudit; error?: string };
      if (!res.ok || !data.audit) {
        setSubmitError(data.error ?? "Could not save the audit. Check your inputs and try again.");
        return;
      }

      router.push(`/audits/${data.audit.id}`);
    } catch {
      setSubmitError("Unable to save audit right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function loadQuickPreset(preset: StoredAudit) {
    setForm({ ...preset.input });
    setInspection(preset.inspection);
    setInspectError(null);
    setSubmitError(null);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
          Audit a Hyderabad small business&apos;s digital presence
        </h1>
        <p className="mt-3 text-base text-muted leading-relaxed max-w-[68ch]">
          Scan a live business website for technical and local-search signals, score five growth
          pillars against Hyderabad peer benchmarks, and produce a prioritized 90-day action plan.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 bg-surface border border-border rounded-lg divide-y divide-border"
        >
          {/* Section 1: Business identity */}
          <section className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">Business profile</h2>
              <p className="text-sm text-muted mt-1">
                Basic location and trade context used to tailor local search checks and benchmarks.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="businessName"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Business name
                </label>
                <input
                  id="businessName"
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => updateField("businessName", e.target.value)}
                  placeholder="e.g., Deccan Smile Dental Care"
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-ink mb-1.5">
                  Business category
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) =>
                    updateField("category", e.target.value as AuditInput["category"])
                  }
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="locality" className="block text-sm font-medium text-ink mb-1.5">
                  Hyderabad locality
                </label>
                <select
                  id="locality"
                  value={form.locality}
                  onChange={(e) =>
                    updateField("locality", e.target.value as AuditInput["locality"])
                  }
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  {HYDERABAD_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Website & Live URL Inspector */}
          <section className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Website &amp; mobile readiness
                </h2>
                <p className="text-sm text-muted mt-1">
                  Run a real-time inspection on the live site or mark manual status if offline.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-ink cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.hasWebsite}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    updateField("hasWebsite", checked);
                    if (!checked) {
                      setInspection(undefined);
                      setInspectError(null);
                    }
                  }}
                  className="h-4 w-4 rounded border-border-strong accent-accent"
                />
                Business has a website
              </label>
            </div>

            {form.hasWebsite ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="websiteUrl" className="block text-sm font-medium text-ink mb-1.5">
                    Website URL (live scan)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Globe
                        className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.75}
                      />
                      <input
                        id="websiteUrl"
                        type="url"
                        value={form.websiteUrl ?? ""}
                        onChange={(e) => updateField("websiteUrl", e.target.value)}
                        placeholder="https://www.edonesolution.com"
                        className="w-full h-11 rounded-md border border-border-strong bg-surface pl-10 pr-3.5 text-sm font-mono-data text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleInspectWebsite}
                      disabled={inspecting}
                      className="h-11 px-4 rounded-md border border-border-strong bg-subtle hover:bg-border/60 active:scale-[0.985] text-sm font-medium text-ink inline-flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-60 cursor-pointer"
                    >
                      {inspecting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                          Scanning site...
                        </>
                      ) : (
                        "Inspect live website"
                      )}
                    </button>
                  </div>

                  {inspectError ? (
                    <p
                      role="alert"
                      className="mt-2 text-sm text-danger flex items-start gap-1.5"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                      <span>{inspectError}</span>
                    </p>
                  ) : null}
                </div>

                {inspection && inspection.reachable ? (
                  <div className="rounded-md border border-border bg-paper p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-good inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                        Live scan succeeded (HTTP {inspection.statusCode})
                      </span>
                      <span className="font-mono-data text-xs text-muted">
                        {inspection.responseTimeMs} ms
                      </span>
                    </div>
                    {inspection.title ? (
                      <p className="text-xs text-muted truncate">
                        Title: <span className="text-ink">{inspection.title}</span>
                      </p>
                    ) : null}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
                      <SignalStatus label="HTTPS active" ok={inspection.httpsEnabled} />
                      <SignalStatus label="Mobile viewport" ok={inspection.hasMobileViewport} />
                      <SignalStatus label="Meta description" ok={inspection.hasMetaDescription} />
                      <SignalStatus
                        label="Call / WhatsApp CTA"
                        ok={inspection.hasClickToCall || inspection.hasWhatsAppLink}
                      />
                      <SignalStatus
                        label="LocalBusiness schema"
                        ok={inspection.hasLocalBusinessSchema}
                      />
                      <SignalStatus
                        label="Hyderabad keywords"
                        ok={inspection.detectedLocalityMentions.length > 0}
                      />
                    </div>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <CheckOption
                    label="HTTPS / SSL active"
                    checked={form.websiteHasHttps}
                    onChange={(v) => updateField("websiteHasHttps", v)}
                  />
                  <CheckOption
                    label="Mobile responsive"
                    checked={form.websiteMobileFriendly}
                    onChange={(v) => updateField("websiteMobileFriendly", v)}
                  />
                  <CheckOption
                    label="Call / WhatsApp CTA"
                    checked={form.websiteHasContactCta}
                    onChange={(v) => updateField("websiteHasContactCta", v)}
                  />
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted bg-paper border border-border rounded-md px-3.5 py-3">
                No website recorded. The roadmap will prioritize a fast, single-page mobile website
                after Google Business Profile essentials.
              </p>
            )}
          </section>

          {/* Section 3: Google Business Profile & Local SEO */}
          <section className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Google Business Profile &amp; local search
              </h2>
              <p className="text-sm text-muted mt-1">
                Maps visibility and consistent Name-Address-Phone details drive local calls.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CheckOption
                label="Google Business Profile claimed & verified"
                checked={form.gbpClaimed}
                onChange={(v) => updateField("gbpClaimed", v)}
              />
              <CheckOption
                label="Hours, map pin & phone number accurate"
                checked={form.gbpAccurateInfo}
                disabled={!form.gbpClaimed}
                onChange={(v) => updateField("gbpAccurateInfo", v)}
              />
              <CheckOption
                label="Recent storefront & service photos added"
                checked={form.gbpRecentPhotos}
                disabled={!form.gbpClaimed}
                onChange={(v) => updateField("gbpRecentPhotos", v)}
              />
              <CheckOption
                label="Services or product catalog listed"
                checked={form.gbpServicesListed}
                disabled={!form.gbpClaimed}
                onChange={(v) => updateField("gbpServicesListed", v)}
              />
              <CheckOption
                label="Identical Name, Address & Phone everywhere"
                checked={form.napConsistent}
                onChange={(v) => updateField("napConsistent", v)}
              />
              <CheckOption
                label="Hyderabad locality keywords on listings/site"
                checked={form.localityKeywordsUsed}
                onChange={(v) => updateField("localityKeywordsUsed", v)}
              />
              <CheckOption
                label="Website linked inside Google Business Profile"
                checked={form.websiteLinkedToGbp}
                disabled={!form.hasWebsite || !form.gbpClaimed}
                onChange={(v) => updateField("websiteLinkedToGbp", v)}
              />
            </div>
          </section>

          {/* Section 4: Reviews & Social Response */}
          <section className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Online reviews &amp; customer response
              </h2>
              <p className="text-sm text-muted mt-1">
                Review recency, rating credibility, and response speed directly shape customer trust.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="averageRating" className="block text-sm font-medium text-ink mb-1.5">
                  Average star rating (0–5)
                </label>
                <input
                  id="averageRating"
                  type="number"
                  step="0.1"
                  min={0}
                  max={5}
                  value={form.averageRating}
                  onChange={(e) =>
                    updateField("averageRating", Math.min(5, Math.max(0, Number(e.target.value) || 0)))
                  }
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-mono-data text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="reviewCount" className="block text-sm font-medium text-ink mb-1.5">
                  Total Google reviews
                </label>
                <input
                  id="reviewCount"
                  type="number"
                  min={0}
                  max={50000}
                  value={form.reviewCount}
                  onChange={(e) =>
                    updateField("reviewCount", Math.max(0, Math.floor(Number(e.target.value) || 0)))
                  }
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-mono-data text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reviewsPerMonth"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  New reviews / month
                </label>
                <input
                  id="reviewsPerMonth"
                  type="number"
                  min={0}
                  max={1000}
                  value={form.reviewsPerMonth}
                  onChange={(e) =>
                    updateField(
                      "reviewsPerMonth",
                      Math.max(0, Math.floor(Number(e.target.value) || 0))
                    )
                  }
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-mono-data text-ink focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="activeSocialPlatforms"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Active social channels (Instagram / WhatsApp / FB)
                </label>
                <select
                  id="activeSocialPlatforms"
                  value={form.activeSocialPlatforms}
                  onChange={(e) => updateField("activeSocialPlatforms", Number(e.target.value))}
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  <option value={0}>0 — None active</option>
                  <option value={1}>1 active platform</option>
                  <option value={2}>2 active platforms (recommended)</option>
                  <option value={3}>3+ active platforms</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="inquiryReplySpeed"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Typical customer inquiry reply time
                </label>
                <select
                  id="inquiryReplySpeed"
                  value={form.inquiryReplySpeed}
                  onChange={(e) =>
                    updateField("inquiryReplySpeed", e.target.value as InquiryReplySpeed)
                  }
                  className="w-full h-11 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
                >
                  {REPLY_SPEED_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <CheckOption
                label="Owner replies regularly to customer reviews"
                checked={form.respondsToReviews}
                onChange={(v) => updateField("respondsToReviews", v)}
              />
              <CheckOption
                label="Publishes fresh social updates at least weekly"
                checked={form.postsRegularly}
                disabled={form.activeSocialPlatforms === 0}
                onChange={(v) => updateField("postsRegularly", v)}
              />
            </div>
          </section>

          {/* Submit bar */}
          <div className="p-5 sm:p-6 bg-paper/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-b-lg">
            <div>
              {submitError ? (
                <p role="alert" className="text-sm text-danger flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {submitError}
                </p>
              ) : (
                <p className="text-sm text-muted">
                  Saves scored report with shareable URL and printable 90-day checklist.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="h-11 px-5 rounded-md bg-accent hover:bg-accent-hover active:scale-[0.985] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-60 shrink-0 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                  Generating report...
                </>
              ) : (
                <>
                  Generate audit report
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right sticky column: Live score preview + Quick-load Hyderabad case studies */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-surface border border-border rounded-lg p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">Live score estimate</h2>
              <span className="text-xs font-medium text-accent">{livePreview.maturityTier}</span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-mono-data text-4xl font-semibold text-ink">
                {livePreview.totalScore}
              </span>
              <span className="text-sm text-muted font-mono-data">/ 100</span>
            </div>

            <div className="h-2 w-full rounded-full bg-subtle overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-200"
                style={{ width: `${livePreview.totalScore}%` }}
              />
            </div>

            <dl className="grid grid-cols-2 gap-3 pt-2 border-t border-border text-xs">
              <div>
                <dt className="text-muted">Hyderabad avg ({totalAuditsCount})</dt>
                <dd className="font-mono-data text-sm font-semibold text-ink mt-0.5">
                  {averageHyderabadScore} / 100
                </dd>
              </div>
              <div>
                <dt className="text-muted">Customer gap (86.3%)</dt>
                <dd className="font-mono-data text-sm font-semibold text-warn mt-0.5">
                  {livePreview.customerReadinessGapPoints} pts
                </dd>
              </div>
            </dl>

            <div className="space-y-2 pt-2 border-t border-border">
              {livePreview.pillars.map((pillar) => (
                <div key={pillar.key} className="flex items-center justify-between text-xs gap-2">
                  <span className="text-muted truncate">{pillar.label}</span>
                  <span className="font-mono-data font-medium text-ink shrink-0">
                    {pillar.score}/{pillar.maxScore}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">Hyderabad sample audits</h2>
              <Link
                href="/benchmarks"
                className="text-xs font-medium text-accent hover:underline"
              >
                View all {totalAuditsCount}
              </Link>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Open a complete Hyderabad case report directly or load it into the form to test
              improvements.
            </p>

            <ul className="divide-y divide-border">
              {sampleAudits.slice(0, 4).map((item) => (
                <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/audits/${item.id}`}
                        className="text-sm font-medium text-ink hover:text-accent transition-colors block truncate"
                      >
                        {item.input.businessName}
                      </Link>
                      <p className="text-xs text-muted mt-0.5">
                        {item.input.locality} · {item.input.category}
                      </p>
                    </div>
                    <span className="font-mono-data text-xs font-semibold text-ink bg-subtle px-2 py-1 rounded shrink-0">
                      {item.breakdown.totalScore}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <Link
                      href={`/audits/${item.id}`}
                      className="text-accent font-medium hover:underline"
                    >
                      Open report
                    </Link>
                    <button
                      type="button"
                      onClick={() => loadQuickPreset(item)}
                      className="text-muted hover:text-ink cursor-pointer"
                    >
                      Load into form
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CheckOption({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      className={`flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-sm transition-colors duration-150 ${
        disabled
          ? "border-border bg-subtle/40 text-muted/60 cursor-not-allowed"
          : checked
            ? "border-accent/40 bg-accent-soft/50 text-ink cursor-pointer"
            : "border-border bg-surface text-ink hover:bg-subtle/50 cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        checked={checked && !disabled}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-border-strong accent-accent shrink-0"
      />
      <span className="leading-snug">{label}</span>
    </label>
  );
}

function SignalStatus({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      {ok ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-good shrink-0" strokeWidth={1.75} />
      ) : (
        <XCircle className="h-3.5 w-3.5 text-warn shrink-0" strokeWidth={1.75} />
      )}
      <span className={ok ? "text-ink" : "text-muted"}>{label}</span>
    </div>
  );
}
