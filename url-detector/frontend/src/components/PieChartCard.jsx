import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS = { Safe: '#3ddc84', Suspicious: '#ffb020', Dangerous: '#ff4d4f' };

export default function PieChartCard({ stats }) {
  const data = [
    { name: 'Safe', value: stats?.safe ?? 0 },
    { name: 'Suspicious', value: stats?.suspicious ?? 0 },
    { name: 'Dangerous', value: stats?.dangerous ?? 0 },
  ];
  const hasData = data.some((d) => d.value > 0);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
        Rating breakdown
      </h3>
      {hasData ? (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={COLORS[entry.name]} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-56 items-center justify-center text-sm text-[var(--text-muted)]">
          No scans yet — run your first scan to populate this chart.
        </div>
      )}
    </div>
  );
}
