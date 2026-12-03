import { useEffect, useState } from 'react';
import api from './api';

// fetches a list with filters + server-side sorting
export default function useList(url, filters, defaultSort) {
  const [rows, setRows] = useState([]);
  const [sort, setSort] = useState({ by: defaultSort, order: 'asc' });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      api.get(url, { params: { ...filters, sortBy: sort.by, order: sort.order } }).then((r) => setRows(r.data)).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [url, JSON.stringify(filters), sort, tick]);
  const onSort = (k) => setSort((s) => ({ by: k, order: s.by === k && s.order === 'asc' ? 'desc' : 'asc' }));
  return { rows, sort, onSort, reload: () => setTick((t) => t + 1) };
}
