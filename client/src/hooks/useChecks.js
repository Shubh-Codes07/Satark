import { useState, useCallback, useEffect } from 'react';
import { apiFetch } from '../lib/api';

const PAGE_LIMIT = 20;

/**
 * Fetches and manages paginated scam check history for the authenticated user.
 */
export function useChecks() {
  const [checks, setChecks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchPage = useCallback(async ({ offset = 0, append = false } = {}) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const res = await apiFetch(`/checks?limit=${PAGE_LIMIT}&offset=${offset}`);
      const rows = Array.isArray(res?.data) ? res.data : [];
      const totalCount = typeof res?.pagination?.total === 'number' ? res.pagination.total : rows.length;

      setChecks((prev) => (append ? [...prev, ...rows] : rows));
      setTotal(totalCount);
    } catch {
      setError('Unable to load your check history right now. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/checks?limit=${PAGE_LIMIT}&offset=0`)
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res?.data) ? res.data : [];
        const totalCount =
          typeof res?.pagination?.total === 'number' ? res.pagination.total : rows.length;
        setChecks(rows);
        setTotal(totalCount);
        setError('');
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load your check history right now. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loadMore = useCallback(() => {
    if (loadingMore || checks.length >= total) return;
    fetchPage({ offset: checks.length, append: true });
  }, [fetchPage, loadingMore, checks.length, total]);

  const deleteCheck = useCallback(async (id) => {
    setDeletingId(id);
    try {
      await apiFetch(`/checks/${id}`, { method: 'DELETE' });
      setChecks((prev) => prev.filter((item) => item.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      return true;
    } catch {
      setError('Could not delete that check. Please try again.');
      return false;
    } finally {
      setDeletingId(null);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchPage({ offset: 0, append: false });
  }, [fetchPage]);

  return {
    checks,
    total,
    hasMore: checks.length < total,
    loading,
    loadingMore,
    error,
    deletingId,
    loadMore,
    deleteCheck,
    refresh,
  };
}

