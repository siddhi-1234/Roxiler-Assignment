import { useState } from 'react';
import api, { errMsg } from '../api';
import useList from '../useList';
import Table from '../components/Table';

function RateCell({ store, onSaved }) {
  const [val, setVal] = useState(store.myRating || '');
  const [msg, setMsg] = useState('');
  const save = async () => {
    try { await api.put(`/stores/${store.id}/rating`, { rating: Number(val) }); setMsg('Saved'); onSaved(); }
    catch (e) { setMsg(errMsg(e)); }
  };
  return (
    <span className="rate">
      <select value={val} onChange={(e) => setVal(e.target.value)}>
        <option value="">Select</option>
        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      <button disabled={!val} onClick={save}>{store.myRating ? 'Modify' : 'Submit'}</button>
      {msg && <small className="muted"> {msg}</small>}
    </span>
  );
}

export default function UserStores() {
  const [f, setF] = useState({ name: '', address: '' });
  const { rows, sort, onSort, reload } = useList('/stores', f, 'name');
  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'address', label: 'Address' },
    { key: 'overall', label: 'Overall Rating' },
    { key: 'myRating', label: 'My Rating', render: (r) => r.myRating ?? '—' },
    { key: 'action', label: 'Rate', sortable: false, render: (r) => <RateCell key={`${r.id}-${r.myRating}`} store={r} onSaved={reload} /> },
  ];
  return (
    <div className="card">
      <h2>Stores</h2>
      <div className="filters">
        <input placeholder="Search by name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input placeholder="Search by address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
      </div>
      <Table columns={columns} rows={rows} sort={sort} onSort={onSort} />
    </div>
  );
}
