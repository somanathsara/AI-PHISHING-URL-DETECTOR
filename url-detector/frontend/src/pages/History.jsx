import { useEffect, useState, useCallback } from 'react';
import HistoryTable from '../components/HistoryTable';
import * as api from '../services/api';

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getHistory({ search, rating, page, limit: 15 });
      setItems(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      // keep last known good state on error
    } finally {
      setLoading(false);
    }
  }, [search, rating, page]);

  useEffect(() => {
    const timeout = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(timeout);
  }, [load]);

  const handleDelete = async (id) => {
    await api.deleteScan(id);
    setItems((prev) => prev.filter((i) => i._id !== id));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Scan history</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Browse, search, and filter every URL that's been analyzed.
        </p>
      </div>

      <HistoryTable
        items={items}
        loading={loading}
        search={search}
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        rating={rating}
        onRatingChange={(v) => {
          setPage(1);
          setRating(v);
        }}
        onDelete={handleDelete}
      />

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-[var(--border)] px-3 py-1 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-[var(--text-muted)]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-[var(--border)] px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
