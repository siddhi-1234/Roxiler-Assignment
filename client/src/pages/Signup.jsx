import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';
import { validate } from '../validators';
import Field from '../components/Field';

export default function Signup() {
  const { login } = useAuth();
  const [v, setV] = useState({ name: '', email: '', address: '', password: '' });
  const [errs, setErrs] = useState({});
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const er = validate(v, ['name', 'email', 'address', 'password']);
    setErrs(er);
    if (Object.keys(er).length) return;
    try { const { data } = await api.post('/auth/signup', v); login(data); }
    catch (err) { setMsg(errMsg(err)); }
  };
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Sign up</h2>
      <Field label="Name (20-60 characters)" error={errs.name}><input value={v.name} onChange={set('name')} /></Field>
      <Field label="Email" error={errs.email}><input value={v.email} onChange={set('email')} /></Field>
      <Field label="Address (max 400)" error={errs.address}><textarea value={v.address} onChange={set('address')} /></Field>
      <Field label="Password (8-16, 1 uppercase, 1 special)" error={errs.password}><input type="password" value={v.password} onChange={set('password')} /></Field>
      {msg && <p className="error">{msg}</p>}
      <button className="primary">Sign up</button>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
