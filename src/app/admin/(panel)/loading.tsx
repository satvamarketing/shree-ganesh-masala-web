/**
 * Shown while an admin page loads. Also gives each admin page its own loading
 * boundary, which production navigation needs: with cache components, a page
 * that reads request data (search filters, the session) has no prerendered
 * shell of its own, and without a boundary the move to it stalls.
 */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="grid gap-4">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-line" />
      <div className="h-24 animate-pulse rounded-2xl bg-white" />
      <div className="h-64 animate-pulse rounded-2xl bg-white" />
      <span className="sr-only-label">Loading…</span>
    </div>
  );
}
