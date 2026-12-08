export default function BusinessAdminPlaceholder({ title }) {
  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-8 border border-slate-200 dark:border-neutral-700 text-center">
      <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">{title}</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-neutral-400">Coming soon</p>
    </section>
  );
}