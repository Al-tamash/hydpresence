import Link from "next/link";

export default function AuditNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-2xl font-semibold text-ink">Audit report not found</h1>
      <p className="mt-2 text-sm text-muted leading-relaxed">
        The requested audit ID does not exist or has expired. You can run a fresh digital presence
        audit or browse saved Hyderabad benchmarks.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="h-10 px-4 rounded-md bg-accent hover:bg-accent-hover text-white text-sm font-medium inline-flex items-center"
        >
          Start new audit
        </Link>
        <Link
          href="/benchmarks"
          className="h-10 px-4 rounded-md border border-border-strong bg-surface hover:bg-subtle text-ink text-sm font-medium inline-flex items-center"
        >
          View benchmarks
        </Link>
      </div>
    </div>
  );
}
