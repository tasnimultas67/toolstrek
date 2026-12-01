export default function ToolsLoading() {
  return (
    <main
      className="tool-page-shell"
      aria-label="Loading tool"
      aria-busy="true"
    >
      <div className="tool-page-shell-inner max-w-7xl animate-pulse space-y-6">
        <div className="h-8 w-40 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
        <section className="rounded-3xl border border-purple-200/70 bg-white/70 p-6 dark:border-purple-900/40 dark:bg-slate-950/50 sm:p-8">
          <div className="h-5 w-36 rounded-full bg-purple-100 dark:bg-purple-950/60" />
          <div className="mt-5 h-10 max-w-xl rounded-xl bg-slate-200/80 dark:bg-slate-800" />
          <div className="mt-3 h-5 max-w-2xl rounded-lg bg-slate-100 dark:bg-slate-900" />
        </section>
        <section className="min-h-80 rounded-3xl border border-slate-200 bg-white/70 p-6 dark:border-slate-800 dark:bg-slate-950/50 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-14 rounded-xl bg-slate-100 dark:bg-slate-900" />
            <div className="h-14 rounded-xl bg-slate-100 dark:bg-slate-900" />
            <div className="h-40 rounded-xl bg-slate-100 dark:bg-slate-900 sm:col-span-2" />
          </div>
        </section>
        <p className="sr-only" role="status">
          Loading your tool…
        </p>
      </div>
    </main>
  );
}
