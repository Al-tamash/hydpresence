import { CheckCircle2, Globe, MinusCircle, XCircle } from "lucide-react";
import type { AuditInput, WebsiteInspection } from "@/lib/types";

export function TechnicalDiagnostics({
  input,
  inspection,
}: {
  input: AuditInput;
  inspection?: WebsiteInspection;
}) {
  if (!input.hasWebsite) {
    return (
      <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 print-break-avoid">
        <h2 className="font-display text-xl font-semibold text-ink">
          Live website technical diagnostics
        </h2>
        <div className="mt-4 flex items-start gap-3 rounded-md bg-paper border border-border p-4 text-sm text-muted">
          <MinusCircle className="h-5 w-5 text-warn shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <p className="font-medium text-ink">No business website recorded</p>
            <p className="mt-1 leading-relaxed">
              This business currently operates without an owned domain. Establishing a lightweight
              HTTPS mobile website is scheduled in Week 3–6 of the roadmap below.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!inspection) {
    return (
      <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 print-break-avoid">
        <h2 className="font-display text-xl font-semibold text-ink">
          Website readiness signals (self-reported)
        </h2>
        <p className="mt-1 text-sm text-muted">
          Recorded from audit inputs ({input.websiteUrl ?? "URL not provided"}). Run a live scan
          from the audit tool to inspect HTML tags and response latency.
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <StatusRow label="HTTPS / SSL active" ok={input.websiteHasHttps} />
          <StatusRow label="Mobile responsive layout" ok={input.websiteMobileFriendly} />
          <StatusRow label="Click-to-call / WhatsApp CTA" ok={input.websiteHasContactCta} />
        </div>
      </section>
    );
  }

  const rows: Array<{ check: string; status: boolean; detail: string }> = [
    {
      check: "HTTPS encryption",
      status: inspection.httpsEnabled,
      detail: inspection.httpsEnabled
        ? "Served over encrypted HTTPS"
        : "Missing HTTPS; browsers flag site as not secure",
    },
    {
      check: "Mobile viewport meta tag",
      status: inspection.hasMobileViewport,
      detail: inspection.hasMobileViewport
        ? "Responsive viewport configured for phones"
        : "No mobile viewport tag detected",
    },
    {
      check: "Page title tag",
      status: inspection.titleLength >= 15,
      detail: inspection.title
        ? `"${inspection.title}" (${inspection.titleLength} chars)`
        : "Missing <title> element",
    },
    {
      check: "Meta description",
      status: inspection.hasMetaDescription,
      detail: inspection.hasMetaDescription
        ? `Present (${inspection.metaDescriptionLength} chars)`
        : "Missing meta description for search snippets",
    },
    {
      check: "Primary H1 heading",
      status: inspection.hasH1,
      detail: inspection.hasH1 ? "<h1> heading detected" : "No <h1> heading found",
    },
    {
      check: "Direct contact CTA (tel: / WhatsApp)",
      status: inspection.hasClickToCall || inspection.hasWhatsAppLink,
      detail:
        inspection.hasClickToCall && inspection.hasWhatsAppLink
          ? "Both Click-to-Call and WhatsApp links found"
          : inspection.hasClickToCall
            ? "Click-to-Call (tel:) link found"
            : inspection.hasWhatsAppLink
              ? "WhatsApp link found"
              : "No one-tap call or WhatsApp link detected",
    },
    {
      check: "Structured data (LocalBusiness JSON-LD)",
      status: inspection.hasLocalBusinessSchema,
      detail: inspection.hasLocalBusinessSchema
        ? "Schema.org business JSON-LD present"
        : "No LocalBusiness JSON-LD markup found",
    },
    {
      check: "Hyderabad locality signals",
      status: inspection.detectedLocalityMentions.length > 0,
      detail:
        inspection.detectedLocalityMentions.length > 0
          ? `Detected: ${inspection.detectedLocalityMentions.slice(0, 5).join(", ")}`
          : "No Hyderabad or neighborhood names detected in HTML",
    },
  ];

  return (
    <section className="bg-surface border border-border rounded-lg p-5 sm:p-6 print-break-avoid">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-border">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Live website technical diagnostics
          </h2>
          <p className="text-xs font-mono-data text-muted mt-1 inline-flex items-center gap-1.5 break-all">
            <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            {inspection.finalUrl ?? inspection.requestedUrl}
          </p>
        </div>

        {inspection.reachable ? (
          <div className="text-xs font-mono-data text-ink bg-subtle px-3 py-1.5 rounded-md shrink-0">
            HTTP {inspection.statusCode} · {inspection.responseTimeMs} ms
          </div>
        ) : (
          <div className="text-xs font-medium text-danger bg-danger-soft px-3 py-1.5 rounded-md shrink-0">
            Site unreachable
          </div>
        )}
      </div>

      {!inspection.reachable && inspection.errorReason ? (
        <p className="mt-4 text-sm text-danger">{inspection.errorReason}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-xs font-semibold text-muted">
                <th className="py-2.5 pr-4">Technical Signal</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Observed Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.check}>
                  <td className="py-3 pr-4 font-medium text-ink whitespace-nowrap">
                    {row.check}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {row.status ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-good">
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Pass
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-warn">
                        <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Missing
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-xs text-muted leading-relaxed">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function StatusRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-paper px-3.5 py-2.5">
      {ok ? (
        <CheckCircle2 className="h-4 w-4 text-good shrink-0" strokeWidth={1.75} />
      ) : (
        <XCircle className="h-4 w-4 text-warn shrink-0" strokeWidth={1.75} />
      )}
      <span className="text-sm text-ink">{label}</span>
    </div>
  );
}
