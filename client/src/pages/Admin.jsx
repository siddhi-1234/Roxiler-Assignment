import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import useList from '../useList';
import { validate } from '../validators';
import Table from '../components/Table';
import Field from '../components/Field';

// Human-readable labels for user roles
const ROLE_LABEL = { ADMIN: 'Admin', USER: 'Normal User', OWNER: 'Store Owner' };

// Form for creating a new user (Admin, Normal User, or Store Owner)
function AddUser({ onAdded }) {
  const empty = { name: '', email: '', address: '', password: '', role: 'USER' };
  const [v, setV] = useState(empty);
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState({ text: '', ok: false });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    // Validate required fields client-side before calling the API
    const er = validate(v, ['name', 'email', 'address', 'password']);
    setErrs(er);
    if (Object.keys(er).length) return;
    try { await api.post('/admin/users', v); setV(empty); setMsg({ text: 'User added', ok: true }); onAdded(); }
    catch (err) { setMsg({ text: errMsg(err), ok: false }); }
  };
  return (
    <form className="card sub" onSubmit={submit}>
      <h3>Add user</h3>
      <div className="grid">
        <Field label="Name" error={errs.name}><input value={v.name} onChange={set('name')} /></Field>
        <Field label="Email" error={errs.email}><input value={v.email} onChange={set('email')} /></Field>
        <Field label="Password" error={errs.password}><input type="password" value={v.password} onChange={set('password')} /></Field>
        <Field label="Role">
          <select value={v.role} onChange={set('role')}>
            {Object.entries(ROLE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Address" error={errs.address}><textarea value={v.address} onChange={set('address')} /></Field>
      </div>
      {msg.text && <p className={msg.ok ? 'success' : 'error'}>{msg.text}</p>}
      <button className="primary">Add user</button>
    </form>
  );
}

// Form for creating a store and optionally assigning a Store Owner
function AddStore({ onAdded }) {
  const empty = { name: '', email: '', address: '', ownerId: '' };
  const [v, setV] = useState(empty);
  const [errs, setErrs] = useState({});
  const [owners, setOwners] = useState([]);
  const [msg, setMsg] = useState({ text: '', ok: false });
  // Fetch available store owners on mount and when the owner dropdown is focused
  const loadOwners = () => api.get('/admin/users', { params: { role: 'OWNER' } }).then((r) => setOwners(r.data));
  useEffect(() => { loadOwners(); }, []);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const er = validate(v, ['name', 'email', 'address']);
    setErrs(er);
    if (Object.keys(er).length) return;
    try {
      // Convert selected ownerId to a number, or null if unassigned
      await api.post('/admin/stores', { ...v, ownerId: v.ownerId ? Number(v.ownerId) : null });
      setV(empty); setMsg({ text: 'Store added', ok: true }); onAdded();
    } catch (err) { setMsg({ text: errMsg(err), ok: false }); }
  };
  return (
    <form className="card sub" onSubmit={submit}>
      <h3>Add store</h3>
      <div className="grid">
        <Field label="Store name" error={errs.name}><input value={v.name} onChange={set('name')} /></Field>
        <Field label="Store email" error={errs.email}><input value={v.email} onChange={set('email')} /></Field>
        <Field label="Owner (optional)">
          <select value={v.ownerId} onChange={set('ownerId')} onFocus={loadOwners}>
            <option value="">— none —</option>
            {owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
          </select>
        </Field>
        <Field label="Address" error={errs.address}><textarea value={v.address} onChange={set('address')} /></Field>
      </div>
      {msg.text && <p className={msg.ok ? 'success' : 'error'}>{msg.text}</p>}
      <button className="primary">Add store</button>
    </form>
  );
}

// Renders filter inputs (text inputs or role select) for a list view
function Filters({ f, setF, fields }) {
  return (
    <div className="filters">
      {fields.map((k) => k === 'role' ? (
        <select key={k} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
          <option value="">All roles</option>
          {Object.entries(ROLE_LABEL).map(([r, l]) => <option key={r} value={r}>{l}</option>)}
        </select>
      ) : (
        <input key={k} placeholder={`Filter by ${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      ))}
    </div>
  );
}

// Admin workspace with dashboard stats, user management, and store management tabs
export default function Admin() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({ users: 0, stores: 0, ratings: 0 });
  // Filter state for the users and stores tables
  const [uf, setUf] = useState({ name: '', email: '', address: '', role: '' });
  const [sf, setSf] = useState({ name: '', email: '', address: '' });
  // Selected user record for the detail panel
  const [detail, setDetail] = useState(null);
  const users = useList('/admin/users', uf, 'name');
  const stores = useList('/admin/stores', sf, 'name');
  const loadStats = () => api.get('/admin/dashboard').then((r) => setStats(r.data));
  useEffect(() => { loadStats(); }, []);
  // Reload dashboard counts and both tables after adding a user or store
  const refresh = () => { loadStats(); users.reload(); stores.reload(); };

  // Column definitions for the users and stores tables
  const userCols = [
    { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Address' },
    { key: 'role', label: 'Role', render: (r) => ROLE_LABEL[r.role] },
    { key: 'view', label: '', sortable: false, render: (r) => <button onClick={() => api.get(`/admin/users/${r.id}`).then((x) => setDetail(x.data))}>View</button> },
  ];
  const storeCols = [
    { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' }, { key: 'rating', label: 'Rating' },
  ];

  return (
    <div>
      {/* Section navigation tabs */}
      <div className="tabs">
        {['dashboard', 'users', 'stores'].map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {/* Dashboard summary metrics */}
      {tab === 'dashboard' && (
        <div className="stats">
          <div className="stat"><h3>{stats.users}</h3><p>Total users</p></div>
          <div className="stat"><h3>{stats.stores}</h3><p>Total stores</p></div>
          <div className="stat"><h3>{stats.ratings}</h3><p>Total ratings</p></div>
        </div>
      )}

      {/* Users tab: creation form, filterable table, and optional detail card */}
      {tab === 'users' && (
        <>
          <AddUser onAdded={refresh} />
          <div className="card">
            <h3>Users</h3>
            <Filters f={uf} setF={setUf} fields={['name', 'email', 'address', 'role']} />
            <Table columns={userCols} rows={users.rows} sort={users.sort} onSort={users.onSort} />
          </div>
          {detail && (
            <div className="card sub">
              <h3>User details <button onClick={() => setDetail(null)}>Close</button></h3>
              <p><b>Name:</b> {detail.name}</p>
              <p><b>Email:</b> {detail.email}</p>
              <p><b>Address:</b> {detail.address}</p>
              <p><b>Role:</b> {ROLE_LABEL[detail.role]}</p>
              {/* Show store rating only when the inspected user is a Store Owner */}
              {detail.role === 'OWNER' && <p><b>Store rating:</b> {detail.rating} ★</p>}
            </div>
          )}
        </>
      )}

      {/* Stores tab: creation form and filterable table */}
      {tab === 'stores' && (
        <>
          <AddStore onAdded={refresh} />
          <div className="card">
            <h3>Stores</h3>
            <Filters f={sf} setF={setSf} fields={['name', 'email', 'address']} />
            <Table columns={storeCols} rows={stores.rows} sort={stores.sort} onSort={stores.onSort} />
          </div>
        </>
      )}
    </div>
  );
}
