"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw, Wrench } from "lucide-react";
import { useEffect } from "react";

export default function ToolsError({ error, reset }) {
  useEffect(() => {
    console.error("Tool page error:", error);
  }, [error]);

  return (
    <main
      className="tool-route-error tool-page-shell"
      aria-labelledby="tool-error-title"
    >
      <div className="tool-page-shell-inner tool-page-content max-w-3xl">
        <section
          className="rounded-3xl border border-rose-200 bg-white/90 p-6 text-center shadow-sm backdrop-blur dark:border-rose-900/60 dark:bg-slate-950/80 sm:p-10"
          role="alert"
        >
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-rose-700 dark:text-rose-300">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" /> Tool interrupted
          </p>
          <h1
            id="tool-error-title"
            className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
          >
            This tool ran into a problem
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            Your browser couldn&apos;t finish opening this tool. Try loading it
            again, or return to the tools library and choose another tool.
          </p>
          {process.env.NODE_ENV === "development" && error?.message ? (
            <pre className="mx-auto mt-5 max-h-40 max-w-2xl overflow-auto rounded-xl bg-slate-100 p-3 text-left text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {error.message}
            </pre>
          ) : null}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brandColor px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brandColorHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reload tool
            </button>
            <Link
              href="/tools"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-purple-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Browse all tools
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
