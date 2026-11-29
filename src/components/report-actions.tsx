"use client";

import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import type { StoredAudit } from "@/lib/types";

export function ReportActions({ audit }: { audit: StoredAudit }) {
  function handleDownloadJson() {
    const blob = new Blob([JSON.stringify(audit, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${audit.id}-digital-presence-audit.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-border">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Run another audit
      </Link>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleDownloadJson}
          className="h-10 px-3.5 rounded-md border border-border-strong bg-surface hover:bg-subtle active:scale-[0.985] text-sm font-medium text-ink inline-flex items-center gap-2 transition-all duration-150 cursor-pointer"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} />
          Export JSON
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="h-10 px-4 rounded-md bg-accent hover:bg-accent-hover active:scale-[0.985] text-white text-sm font-medium inline-flex items-center gap-2 transition-all duration-150 cursor-pointer"
        >
          <Printer className="h-4 w-4" strokeWidth={1.75} />
          Print action sheet
        </button>
      </div>
    </div>
  );
}
