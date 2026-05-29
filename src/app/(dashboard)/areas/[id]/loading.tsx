export default function AreaDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-8 px-4 py-8 sm:px-6">
      <div className="h-4 w-24 rounded-lg bg-muted" />
      <div className="space-y-3">
        <div className="h-10 w-64 rounded-xl bg-muted" />
        <div className="h-4 w-40 rounded-lg bg-muted" />
      </div>
      <div className="h-40 rounded-3xl bg-muted" />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-32 rounded-2xl bg-muted lg:col-span-2" />
        <div className="h-48 rounded-2xl bg-muted lg:col-span-3" />
      </div>
    </div>
  );
}
