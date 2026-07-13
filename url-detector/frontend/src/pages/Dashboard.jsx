import { useEffect, useState, useCallback } from 'react';
import URLInputForm from '../components/URLInputForm';
import ResultCard from '../components/ResultCard';
import StatsCards from '../components/StatsCards';
import PieChartCard from '../components/PieChartCard';
import * as api from '../services/api';

export default function Dashboard() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      const res = await api.getStats();
      setStats(res.data.data);
    } catch (err) {
      // stats are supplementary; fail silently in the UI
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleAnalyze = async (url) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await api.scanUrl(url);
      setResult(res.data.data);
      loadStats();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong while analyzing this URL.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-signal-safe">Link safety scanner</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Check a URL before you trust it
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-muted)]">
          We check protocol, host, structure, and known threat indicators, then return a risk score
          from 0–100 with the exact reasons behind it.
        </p>
      </div>

      <URLInputForm onAnalyze={handleAnalyze} loading={loading} />

      {error && (
        <p className="mt-4 rounded-lg border border-signal-dangerous/30 bg-signal-dangerous/10 px-4 py-2.5 text-sm text-signal-dangerous">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-6">
          <ResultCard result={result} />
        </div>
      )}

      <div className="mt-12">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          Dashboard
        </h2>
        <StatsCards stats={stats} />
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <PieChartCard stats={stats} />
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Recent scans
            </h3>
            {stats?.recent?.length ? (
              <ul className="divide-y divide-[var(--border)]">
                {stats.recent.map((item) => (
                  <li key={item._id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="truncate font-mono text-xs">{item.url}</span>
                    <span
                      className={`shrink-0 text-xs font-medium ${
                        item.rating === 'Safe'
                          ? 'text-signal-safe'
                          : item.rating === 'Suspicious'
                          ? 'text-signal-suspicious'
                          : 'text-signal-dangerous'
                      }`}
                    >
                      {item.rating}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">Nothing scanned yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
