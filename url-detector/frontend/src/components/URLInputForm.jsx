import { useState } from 'react';
import { ScanLine, Loader2 } from 'lucide-react';

export default function URLInputForm({ onAnalyze, loading }) {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!value.trim()) return;
    onAnalyze(value.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-1.5 shadow-sm">
        {loading && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <div className="animate-scan absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-signal-safe/15 to-transparent" />
          </div>
        )}
        <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-3 px-4 py-3">
            <ScanLine size={18} className="shrink-0 text-[var(--text-muted)]" />
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Paste a URL to scan — e.g. https://example.com/login"
              className="w-full bg-transparent font-mono text-sm outline-none placeholder:text-[var(--text-muted)]"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="m-1 flex items-center justify-center gap-2 rounded-xl bg-signal-safe px-5 py-2.5 text-sm font-semibold text-[#04140a] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Analyzing
              </>
            ) : (
              'Analyze URL'
            )}
          </button>
        </div>
      </div>
      {touched && !value.trim() && (
        <p className="mt-2 text-xs text-signal-dangerous">Enter a URL before running a scan.</p>
      )}
    </form>
  );
}
