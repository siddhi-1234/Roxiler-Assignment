import { useEffect, useState } from 'react';
import api from '../api';
import Table from '../components/Table';

export default function Owner() {
  const [data, setData] = useState({ stores: [], raters: [] });
  const [sort, setSort] = useState({ by: 'date', order: 'desc' });
  useEffect(() => {
    api.get('/owner/dashboard', { params: { sortBy: sort.by, order: sort.order } }).then((r) => setData(r.data));
  }, [sort]);
  const onSort = (k) => setSort((s) => ({ by: k, order: s.by === k && s.order === 'asc' ? 'desc' : 'asc' }));
  const columns = [
    { key: 'name', label: 'User' },
    { key: 'email', label: 'Email' },
    { key: 'store', label: 'Store', sortable: false },
    { key: 'rating', label: 'Rating' },
    { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
  ];
  return (
    <div className="card">
      <h2>My Store Dashboard</h2>
      {data.stores.length === 0 && <p className="muted">No store is assigned to you yet.</p>}
      <div className="stats">
        {data.stores.map((s) => (
          <div className="stat" key={s.id}>
            <h3>{s.average_rating} ★</h3>
            <p>{s.name}<br /><small>{s.total_ratings} rating(s)</small></p>
          </div>
        ))}
      </div>
      <h3>Users who rated my store</h3>
      <Table columns={columns} rows={data.raters} sort={sort} onSort={onSort} />
    </div>
  );
}
