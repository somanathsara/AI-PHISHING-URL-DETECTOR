import { Trash2, Download, Search } from 'lucide-react';
import { exportCsvUrl } from '../services/api';

const RATING_DOT = {
  Safe: 'bg-signal-safe',
  Suspicious: 'bg-signal-suspicious',
  Dangerous: 'bg-signal-dangerous',
};

export default function HistoryTable({ items, search, onSearchChange, rating, onRatingChange, onDelete, loading }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-1.5">
          <Search size={14} className="text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search scanned URLs…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={rating}
            onChange={(e) => onRatingChange(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
          >
            <option value="">All ratings</option>
            <option value="Safe">Safe</option>
            <option value="Suspicious">Suspicious</option>
            <option value="Dangerous">Dangerous</option>
          </select>
          <a
            href={exportCsvUrl()}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--text)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)]"
          >
            <Download size={13} />
            Export CSV
          </a>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--text-muted)]">
              <th className="px-4 py-2.5 font-medium">URL</th>
              <th className="px-4 py-2.5 font-medium">Rating</th>
              <th className="px-4 py-2.5 font-medium">Score</th>
              <th className="px-4 py-2.5 font-medium">Scanned</th>
              <th className="px-4 py-2.5 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                  Loading history…
                </td>
              </tr>
            )}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                  No scans match your filters yet.
                </td>
              </tr>
            )}
            {!loading &&
              items.map((item) => (
                <tr key={item._id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg)]/60">
                  <td className="max-w-[260px] truncate px-4 py-2.5 font-mono text-xs">{item.url}</td>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-1.5 text-xs font-medium">
                      <span className={`h-1.5 w-1.5 rounded-full ${RATING_DOT[item.rating]}`} />
                      {item.rating}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{item.riskScore}</td>
                  <td className="px-4 py-2.5 text-xs text-[var(--text-muted)]">
                    {new Date(item.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => onDelete(item._id)}
                      aria-label="Delete scan"
                      className="text-[var(--text-muted)] hover:text-signal-dangerous"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
