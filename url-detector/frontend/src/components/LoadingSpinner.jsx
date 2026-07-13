export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-[var(--text-muted)]">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[var(--border)] border-t-signal-safe" />
      </div>
      <p className="animate-pulse-soft font-mono text-xs">{label}</p>
    </div>
  );
}
