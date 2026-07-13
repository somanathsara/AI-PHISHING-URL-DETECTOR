import { ScanSearch, ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

const CARDS = [
  { key: 'total', label: 'Total scanned', icon: ScanSearch, accent: 'text-[var(--text)]' },
  { key: 'safe', label: 'Safe', icon: ShieldCheck, accent: 'text-signal-safe' },
  { key: 'suspicious', label: 'Suspicious', icon: ShieldAlert, accent: 'text-signal-suspicious' },
  { key: 'dangerous', label: 'Dangerous', icon: ShieldX, accent: 'text-signal-dangerous' },
];

export default function StatsCards({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CARDS.map(({ key, label, icon: Icon, accent }) => (
        <div
          key={key}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">{label}</span>
            <Icon size={15} className={accent} />
          </div>
          <p className={`mt-2 font-mono text-2xl font-bold ${accent}`}>{stats?.[key] ?? 0}</p>
        </div>
      ))}
    </div>
  );
}
