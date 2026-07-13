import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import * as api from '../services/api';
import StatsCards from '../components/StatsCards';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAdminOverview(), api.listUsers()])
      .then(([o, u]) => {
        setOverview(o.data.data);
        setUsers(u.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin analytics…" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">Admin analytics</h1>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        Platform-wide scan volume, ratings, and registered users.
      </p>

      <div className="mt-6">
        <StatsCards
          stats={{
            total: overview.totalScans,
            safe: overview.safe,
            suspicious: overview.suspicious,
            dangerous: overview.dangerous,
          }}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Scan volume — last 7 days
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.dailyVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="_id" tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', fontSize: 12 }}
                />
                <Bar dataKey="count" fill="#3ddc84" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Registered users ({overview.userCount})
          </h3>
          <div className="max-h-56 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-[var(--text-muted)]">
                  <th className="py-1.5">Name</th>
                  <th className="py-1.5">Email</th>
                  <th className="py-1.5">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-[var(--border)]">
                    <td className="py-1.5">{u.name}</td>
                    <td className="py-1.5 text-[var(--text-muted)]">{u.email}</td>
                    <td className="py-1.5">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
